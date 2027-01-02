## 2027-01-02 — v10.2.42: Del rundtur virker for importerte turer

«Del rundtur» gjorde ingenting når du fulgte en tur importert fra GPX. Nå deles alle lagrede stier som selve streken, så den som får lenken ser nøyaktig den samme turen, også der den går utenfor stinettet. Kartet åpner seg med turen klar til å følges, og stien ligger lagret i kartet. Følger du en lagret sti mens kartet fortsatt laster detaljer, mister ikke Lende lenger hvilken sti det er.

---

## 2027-01-02 — v10.2.41: Importer en tur fra GPX

«Mine kart» har fått knappen «Importer tur (GPX)» ved siden av «Importer delt kart». Velg en GPX-fil fra for eksempel ut.no, så lager Lende et kart rundt turen, gir det turens navn og lagrer ruta som en sti du kan følge, med lengde, stigning og gangtid. Punkter i fila blir stedsmerker. Er turen større enn det største kartet, lages kartet der turen starter. Importerer du samme tur igjen, åpnes kartet du alt har. Fila kan være opptil 10 MB. Importerte og delte kart har nå en merkelapp i lista, for eksempel «Tur fra UT.no» eller «Delt kart». «Prøv på nytt» på et uferdig kart tar nå vare på stiene og stedsmerkene.

---

## 2027-01-01 — v10.2.40: 3D-sjekkene tåler at Kartverket er nede

Ingen endring i appen. Røyktestene av 3D trenger høydedata, og kunne bli røde når Kartverkets høydetjeneste var nede. Nå hoppes de over da, slik som relieff-sjekkene. De hopper bare når appen selv har meldt at hentingen feilet og tjenesten ikke svarer på en egen prøve, så en feil hos oss gir fortsatt rød test. Vakler tjenesten, slik at appen mister den mens prøven får svar, kjøres sjekken én gang til.

---

## 2027-01-01 — v10.2.39: Jernbanebroene kommer med

Broene på jernbane, T-bane og trikk står nå i 3D, med skinner for hvert spor, og viser navn og mål når du trykker på dem i 2D eller 3D. De leses ut av kartet, der OpenStreetMap er kilden, så de er med på lagrede kart og uten nett. Nye kart husker i tillegg navnet på banen. Dobbeltspor blir én bro. Kjenner Statens vegvesen broen, hentes mål og byggeår derfra. Noen jernbanebroer ble før tegnet langs veien under i stedet for langs sporet, og det er rettet. Form og pilarer er som regel anslått, og kortet sier det. Kylling bru og Stuguflåtbrua på Raumabanen har fått steinhvelvene sine, med riktige spennvidder.

---

## 2027-01-01 — v10.2.38: Tolv kjente bygg til i 3D, fra Lindesnes til Vardø

Nye bygg med egen form i 3D er Mjøstårnet, Heddal stavkirke, Røros kirke, Kongsberg kirke, Kristiansand domkirke, Lindesnes fyr, Fredriksten festning i Halden, Vågan kirke (Lofotkatedralen), Svolvær kirke, Nordlyskatedralen i Alta, Hammerfest kirke og Vardøhus festning med stjerneformen. Alle bygger på Kartverkets laserdata, står i listen i «Om» og kan åpnes fra 2D-kartet.

---

## 2027-01-01 — v10.2.37: Ishavskatedralen, Vikingskipet og tre bygg til i 3D

Kjente bygg i 3D dekker nå også Nord-Norge. Nye bygg er Ishavskatedralen og Tromsø domkirke i Tromsø, Vikingskipet og Hamardomen i Hamar, og Garmo stavkirke på Maihaugen i Lillehammer. Alle bygger på Kartverkets laserdata, som nå hentes fra dekningen for hele landet når bygget ligger i nord. Byggene står i listen i «Om» og kan åpnes fra 2D-kartet.

---

## 2027-01-01 — v10.2.36: Holmenkollen og kjente bygg i fire byer til

Åtte nye bygg har fått egen form i 3D: Holmenkollbakken og Akershus slott i Oslo, Nidarosdomen og Kristiansten festning i Trondheim, Håkonshallen og Rosenkrantztårnet i Bergen, Stavanger domkirke og Bragernes kirke i Drammen. Holmenkollbakken er formet for hånd, fordi tilløpet svever over bakken. De andre er regnet ut av Kartverkets laserdata. Alle står i listen i «Om» og kan åpnes fra 2D-kartet.

---

## 2027-01-01 — v10.2.35: Broen får navn og fakta i 2D

Trykk på en bro i 2D-kartet, så viser infopanelet navnet, hva slags bro det er, lengde, spenn, bredde, materiale og byggeår. Opplysningene kommer fra Statens vegvesen, slik som i 3D, med lenke til Vegkart. Broer på stier og traktorveier hentes fra OpenStreetMap. «Se broen i 3D» åpner 3D rett på broen, sett fra siden. Det virker også på nabofliser, og broer du har sett før, huskes uten nett.

---

## 2027-01-01 — v10.2.34: Kjente bygg i 3D

Kjente bygg i Oslo har fått sin egen form i 3D, så det er lettere å se hvor du er: Slottet, Operahuset, MUNCH, Plaza, Posthuset, Rådhuset, Barcode, Deichman, Stortinget, domkirken, Nationaltheatret, Universitetet og Spektrum. Form og høyde er målt i Kartverkets laserdata og forenklet, mens vinduer og farger er omtrentlige. Byggene står i stedet for de vanlige husene og kan slås av under Kartlag. Trykk på bygget i 2D-kartet, så finner du en lenke rett til det i 3D. «Om» har fått en egen, søkbar liste der hvert bygg vises i sakte rotasjon på et lite kart, og en billedserie som viser veien fra laserpunkter til ferdig modell. Kilder og lisenser står i «Om» og i ATTRIBUTION.md.

---

## 2027-01-01 — v10.2.33: Stibroene kommer med i 3D

Broene på stier og traktorveier står nå også i 3D, som enkle trebroer. De leses ut av kartet, der OpenStreetMap er kilden, så de er med på lagrede kart og uten nett. Nye kart husker i tillegg navnet på broen og om den er en hengebro eller har en annen særpreget form. Kortet sier at materiale, bredde og høyde er anslått. Finnes broen også hos Statens vegvesen, vises den bare én gang, med opplysningene derfra. Kilden står i «Om».

---

## 2027-01-01 — v10.2.32: Broene får form i 3D

3D viser nå broene på veinettet, og de ser ut som det de er: hengebroer med tårn og kabler, buebroer, fagverk, steinhvelv, skråstag, flytebroer, trebroer og vanlige bjelkebroer. Plassering, type og mål kommer fra Nasjonal vegdatabank hos Statens vegvesen. Tårnhøyde, buer og pilarer er anslått, og kortet sier hva. Trykk på en bro eller nåla dens for navn, lengde, spenn, materiale og byggeår, med lenke til Vegkart. Broer over 20 meter og særpregede typer har egen nål. Både broene og nålene kan slås av under Kartlag. Gamle kart får dem også, og de huskes uten nett. Kilden står i «Om». Små broer på stier mangler som regel i databanken.

---

## 2027-01-01 — v10.2.31: Hele arket får data i MCP-kart

Kart som MCP-serveren bygget langt øst i landet, manglet skog, stier og annet i hjørnene. Ved Karasjok stoppet skogen langs rette linjer. Serveren spurte om data for en boks som ikke dekket hele arket. Nå regner den ut boksen på samme måte som appen. Kart bygget i appen er uendret.

---

## 2027-01-01 — v10.2.30: Skrått kart går lettere

Skrått 2D-kart var tungt å dra og særlig å rotere når man var zoomet inn. Tre ting kostet: nettleseren tegnet hele det skrå arket via et stort mellombilde, arket ble tegnet på nytt for hver tiende grad, og navnene ble snudd for hvert bilde mens man roterte. De to første er borte, og på skrått kart følger navnene arket til man slipper, og rettes opp da. I testnettleseren tar hvert bilde nå 18 ms ved rotasjon mot 67 før, og 17 mot 33 når man drar. Det lengste hakket er under det halve av før. Det flate kartet er uendret.

---

## 2027-01-01 — v10.2.29: Skogtonene gjelder hele landet

Lyse og mørke grønntoner etter skogens høyde fantes bare i Buskerud. Nå er all skog på fastlandet målt, 128 000 km² fra Agder til Finnmark, bortsett fra noen få kvadratkilometer helt øst i Finnmark. Skoggrensen som skiller ut fjellskogen, er regnet på nytt og dekker også Øst-Finnmark: rundt 1000 moh. på Norefjell, 334 ved Tromsø og 165 ved Kirkenes. Et nytt kart laster bare de én til fire flisene det trenger, og største flis er 117 kB. Kart som alt er lagret, får tonene når de bygges på nytt.

---

## 2026-12-31 — v10.2.28: 3D-knappene følger tekststørrelsen

Knappene øverst i 3D var like små uansett hvilken tekststørrelse man hadde valgt. Nå vokser de med teksten, så langt fire knapper får plass i bredden, og det samme gjør knappene og skyveren i Sollys. Oversikt, Sollys og Vær la seg under hverandre ved stor tekst og dekket en tredjedel av kartet. Nå står de på én rad med ikonet over teksten når bredden er knapp. I liggende format kan man igjen dra og zoome i kartet ved siden av Sollys-panelet, der en usynlig stripe stoppet trykkene, og hele panelet får plass på skjermen. Har man slettet alle kartene sine, sier meldingen nå «Du har ingen kart» og tilbyr «Kart der du er» og «Nytt turkart» i stedet for en vei til en tom liste.

---

## 2026-12-31 — v10.2.27: Skogen får lyse og mørke grønntoner

Turkartet viser nå forskjell på skogen i Buskerud: høy og tett skog er mørkere grønn, lav og åpen skog er lysere, og fjellskogen opp mot skoggrensen er lysest. Skoggrensen er regnet ut for hver del av landet, så den ligger høyt i Jotunheimen og lavt ved kysten og i nord. Høydekurvene er litt mørkere så de synes godt på alle tonene, og åkeren er blitt gul så den ikke forveksles med åpen skog. Bygg kartet på nytt for å få tonene. Resten av landet får dem når skogen der er målt.

---

## 2026-12-31 — v10.2.26: Skoghøyde for Buskerud, klar til å tegnes

Skogen i Buskerud er målt og lagt i små datafiler: hvor høy og tett den er, i ruter på 40 meter. Det er grunnlaget for ulike grønntoner i turkartet, der høy og tett skog blir mørkere enn lav og åpen. Kartet ser ut som før inntil tonene er på plass.

---

## 2026-12-31 — v10.2.25: Husene står i riktig høyde i 3D

Høyden på husene i 3D er nå målt og ikke gjettet. Lende henter Kartverkets overflatemodell når du åpner 3D og finner taket på hvert hus, så Plaza og Postgirobygget rager over resten av Oslo S. Et høyhus på en lavere sokkel blir tegnet som nettopp det. Høydene huskes, så de virker uten nett neste gang, og gamle kart får dem også. Uten måling brukes anslaget fra før. Kilden står i «Om».

---

## 2026-12-31 — v10.2.24: Forsiden sier riktig fra om kartene dine

Varselet om et kart som ikke svarte, sier nå bare at kartet ligger i listen når det faktisk gjør det. Kan ikke listen leses, står det rett ut, med en knapp for å prøve igjen. Før så det ut som om du ikke hadde noen kart.

---

## 2026-12-31 — v10.2.23: Oslofjorden låser ikke appen lenger

Kart ved en kyst med mange badestrender kunne låse appen i flere minutter rett etter at kartet kom opp. Søket fant ut hvilket vann hver strand ligger ved ved å måle mot hvert eneste punkt i sjøkartet. Nå ser det bare på vannet i nærheten av stranda, og svarene er de samme.

---

## 2026-12-31 — v10.2.22: Lettere bykart, og ingen vei inn i et kart som henger

Tette kart som Oslo viser nå bare hovedtrekkene når man ser hele kartet. Småveier, bygninger, broer og parkering kommer når man zoomer inn. Slike områder forenkles også når tetthetsmålingen ikke svarer, og appen låser seg i kortere perioder mens kartet bygges. Svarer et kart ikke, åpner Lende forsiden neste gang i stedet for det samme kartet, og forsiden har en feillogg som kan kopieres.

---

## 2026-12-31 — v10.2.21: Lende følger skriftstørrelsen din

Har du valgt større skrift på telefonen eller i nettleseren, starter Lende med den samme størrelsen, opptil 200 %. Velger du en størrelse i Lende, går den foran, og under «Utseende» kan du gå tilbake til enhetens. På Android krever det en ny utgave av Chrome.

---

## 2026-12-31 — v10.2.20: «Nytt turkart» tåler stor tekst

Med stor tekst stakk rammen rundt kartutsnittet utenfor det lille kartet. Nå vises hele utsnittet, enten det er kvadratisk, stående eller liggende, og kartet flytter seg like langt som fingeren når du drar i det. Målet og «© Kartverket» står under kartet i stedet for oppå rammen, bredden og høydekurvene deler linje med etiketten sin, ordene deles ikke lenger midt i, og tittelen i vinduene kuttes ikke. Skjemaet følger også tekststørrelsen når det åpnes fra forsiden.

---

## 2026-12-31 — v10.2.19: Hus og trær kaster skygge i 3D

Husene og trærne kaster nå skygge på bakken. Husene kommer dessuten først når du zoomer inn, slik trærne alt gjør: de vokser opp av bakken sammen med skyggene, så oversikten er ren og rask. Skyggene følger sola: dra i klokka under Sollys og se dem svinge rundt og bli lange mot kvelden. Uten valgt klokkeslett kommer lyset fra nordvest, som på kartet ellers. Skyggene er litt grovere mens du drar, og skarpe når du slipper. De forsvinner om natta og når «Hus og trær» er av. De faller på bakken og vannet, ikke på veggen til nabohuset, og i bratte bakker er lengden omtrentlig. Kart du har fra før trenger ikke bygges på nytt for dette.

---

## 2026-12-31 — v10.2.18: Alle husene i 3D, med saltak

I tettbygde strøk viste 3D bare de få husene som står for seg selv, fordi kartet slår tette nabolag sammen til én grå flate. Nå husker kartet hvert enkelt hus, og 3D reiser dem alle med vegger og saltak, i litt ulike farger, så sola treffer takflatene ulikt gjennom dagen. Store bygg har fortsatt flatt tak. Høyden er anslått etter grunnflaten. 2D-kartet ser ut som før. Kart du har fra før må bygges på nytt for å få husene; Vardåsen, som følger med appen, har dem alt. På svært store ark vises de 20 000 største.

---

## 2026-12-31 — v10.2.17: Se sollyset på stedet i 3D

Under «Sol i dag» i panelet du får når du holder på et punkt, står nå lenken «Se sollyset her i 3D». Den åpner 3D-visningen med Sollys-panelet framme og en rød knappenål på stedet, så du kan dra i klokka og se når skyggene når dit. Kameraet lander ved stedet i stedet for over hele kartet. Nåla står selv om du har skrudd av knappenålene i Kartlag, og visningen åpner i dagslys også når det er mørkt ute.

---

## 2026-12-31 — v10.2.16: «Nytt turkart» starter der du er, og en ryddigere hovedmeny

Har du gitt Lende lov til å bruke posisjonen, åpner «Nytt turkart» nå med utsnittet der du står, uten at du må trykke på GPS-knappen. Skjemaet spør aldri om lov av seg selv. Er posisjonen ikke tilgjengelig, starter det på Vardåsen i Asker, samme sted som det innebygde kartet, i stedet for Oslo sentrum. Nederst i hovedmenyen står nå tre knapper: Om, Utseende og Preferanser. «Utseende» samler lyst og mørkt tema, hovedfarge, tekststørrelse og skriften på kartet, som før lå i menyen og i Stil-fana. «Preferanser» åpner de samme innstillingene som i Valg, også når du ikke har et kart åpent. Knappen «Bygg om dette området med valgte innstillinger» er fjernet.

---

## 2026-12-30 — v10.2.15: Lende-chatten blir billigere i drift

Chatten sendte innstillingen for lav innsats i et felt Claude Haiku ikke bruker, så den hadde trolig ingen virkning. Nå går den i riktig felt (`output_config`), og svarene kan bli litt kortere og raskere. Instruksjonene og verktøyene, som er like i hvert kall, merkes for leverandørens prompt-cache, der gjenbrukt tekst koster en tidel. Meldingene, kartkonteksten og posisjonen din merkes ikke. Avviser modellen et av feltene, kjøres kallet om igjen uten, og Workeren sier fra i loggen og i headeren `X-Lende-Utelatt`. Røyktesten i deploy-jobben sender samme forespørsel to ganger og advarer hvis cachen ikke treffer.

---

## 2026-12-30 — v10.2.14: Nedtellingen rundt menyknappen puster

Holder du skjermen våken, viser ringen rundt menyknappen hvor lenge det er igjen. Den så ut som en vanlig kantlinje, særlig de første minuttene. Nå står det en prikk i enden av ringen som puster rolig ut og inn, og et svakt spor bak viser tiden som er brukt. Ringen trekker seg tilbake mot toppen som på en eggeklokke, og den flytter seg hvert sekund i stedet for hvert femtende. Har du slått på redusert bevegelse på telefonen, står prikken stille.

---

## 2026-12-30 — v10.2.13: Forsiden åpner raskere, og alle sidene virker i flymodus

Forsiden henter nå bare det den viser. «Nytt turkart», «Om Lende», chatten, import av kart og selve kartbyggeren lastes først når du trenger dem, så appen er klar omtrent dobbelt så fort på et tregt mobilnett. Kartene bygges også litt raskere: punktprojeksjonen, sjøflatene, stupene og bymassen regner mindre for nøyaktig samme kart. I flymodus ble «Nytt turkart», tegnforklaringen og kartet tidligere en tom side hvis du ikke hadde åpnet dem på nett først. Nå legges de klare når appen installeres eller oppdateres. Avbrøt du byggingen av et kart fra «Mine kart» i et uheldig øyeblikk, kunne appen kaste en feil; det er rettet. Ellers er død kode og gamle kommentarer ryddet bort, så koden er lettere å lese.

---

## 2026-12-30 — v10.2.12: Søket svarer mens du skriver, og «Om Lende» forklarer Sollys og skrått kart

Søker du på et ord i «Om Lende» på en Android-telefon, skjedde det ingenting før du trykket mellomrom eller Enter, fordi søket ventet på at tastaturet skulle bli ferdig med ordet. Nå svarer det for hver bokstav, og viser bare avsnittene med treff i stedet for hele seksjonen. Det samme er rettet i søket etter innsjøer, på himmelen og etter sted i «Nytt kart». Sollys sto gjemt nederst i avsnittet om 3D, og skrått kart bare i «Tips til bruk». Begge har nå hver sin overskrift under Turkart: hva du bruker dem til, hvordan du slår dem på, og hva de ikke viser. Den gule hovedfargen heter nå Soleie, som de andre fargene med navn fra naturen.

---

## 2026-12-30 — v10.2.11: Roligere bilde når du går en tur i 3D

Øverst i 3D er det nå én linje med fire knapper: sol/måne, Kartlag, Info og lukk. Knappenåler, stier, høydekurver, hus og trær er blitt navngitte brytere i Kartlag, sammen med valget av nåletyper. Klokkeikonet er borte: det betydde «stopp ved severdigheter», og ligger nå der med navn. Turen styres fra ett kort nederst, med tall, tidsakse og knapper samlet, på én linje i liggende. Før start viser kortet bare retningene, uten spørsmålet over. Retur er en U-sving og «Avslutt turen» en firkant, og hold på en knapp (eller musa over) forklarer hva den gjør. Avslutter du ved et uhell, kan du angre og stå der du sto. Tempo er én knapp, og ↻ kommer når turen er gått, så «Start på nytt» og «Til ruta» trengs ikke lenger. I liggende havnet Play og Retur tidligere utenfor skjermen før start; det er rettet.

---

## 2026-12-30 — v10.2.10: Velg din egen hovedfarge

Under lyst og mørkt tema i hovedmenyen velger du nå hovedfarge: Lende-gul, Mose, Gran, Bre, Fjord, Fiol eller Lyng, eller en helt fri farge med pluss. Fargen følger knapper, brytere, slidere og ringer. Er den for svak mot lys eller mørk bakgrunn, flytter Lende lysheten til den holder WCAG 2.2 AA (4,5:1 for tekst, 3:1 for kontroller) og sier fra under fargene. Samtidig er blek aksenttekst i verneområde- og 3D-panelene gjort lesbar i lyst tema.

---

## 2026-12-30 — v10.2.9: Høyde på små tjern og roligere brytere

Holder du fingeren på et vann, står høyden over havet der også når NVE ikke har vannet, eller når du er uten dekning. Innsjødatabasen har ikke tjern under 2,5 dekar, og da sto det «Vannflate-høyde ikke tilgjengelig». Nå leses høyden av samme høydemodell som vanntallene i kartet, eller av bakken langs vannkanten der modellen har et hull. Den står med «ca.» og hvor den er hentet fra. Bryterne i «Valg» og Preferanser står nå på linje med tittelen, så forklaringen får hele bredden. På stor tekst flytter bryteren seg under tittelen.

---

## 2026-12-30 — v10.2.8: Velg vei i lende, og gå hjem igjen

Trykker du på en sti i 3D, spør Lende nå hvilken vei du vil gå når stien går flere veier derfra: «Gå nord i lende», «Gå sørvest i lende» og så videre, med stitype og lengde under. Før gikk turen alltid bort fra kameraet, og derfor kom man opp på Galdhøpiggen, men ikke ned igjen. Stikryssene bruker de samme himmelretningene. En planlagt rute kan gås fra start eller fra mål. Ved siden av ▶ står «Retur», som snur der du er og går tilbake til start. Knappen heter da «Snu», og fortsetter den opprinnelige turen.

---

## 2026-12-30 — v10.2.7: Roligere 3D og lettere skråkart

3D åpner nå uten værrad og nordlyspanel. Du slår dem på med «Vær» ved siden av «Sollys» om dagen og «Nordlys» nede til venstre om natta, og varselet hentes først da. Knappen «Stjernekikker» som dukket opp når man så opp i himmelen, er borte: klokka avgjør om du kommer inn i dag eller natt, også fra det skrå kartet. «Avslutt turen» finnes nå for alle turer i 3D, også planlagte, og terrenget blir stående etterpå. På skrått kart er det bare flisa du står på som ligger på skrå. De andre flisene vises som gule ruter, og kartet utvider seg ikke av seg selv før det er flatt igjen.

---

## 2026-12-30 — v10.2.6: Skråkartet følger zoomen

Et skrått kart ligger nå brattere jo tettere på du er. Tett på terrenget er det 45 grader, mot 30 før, så du får bedre overblikk framover. Zoomer du ut, reiser kartet seg gradvis mot flatt, til 15 grader når hele kartet er synlig. Der viste en bratt vinkel mest tom bakgrunn. Punktet mellom fingrene står stille mens vinkelen endrer seg, og 3D åpner fra den vinkelen kartet har akkurat da.

---

## 2026-12-30 — v10.2.5: Skrått kart uten 3D

Drar du oppover med to fingre, legger kartet seg på skrå og blir der. Før åpnet gesten 3D av seg selv, og man måtte vente på lastingen selv om man bare ville se litt lenger framover. Nå er det det samme turkartet, og du flytter, zoomer, vrir og trykker som før. «Vis i 3D» og «Flatt kart» står nede til venstre, og 3D lastes først når du ber om det. Uten gesten bruker du «Skrå» i snarvei-raden eller V på tastaturet, og Escape legger kartet flatt.

---

## 2026-12-30 — v10.2.4: Fasit sier fra når Turrutebasen ikke svarer

Fasit-suiten meldte et avvik på Rondvassbu som ikke fantes: Turrutebasen hadde ikke svart på noen av stedene, og feilen ble lest som «ingen ruter her». Nå regnes HTTP-feil og feilmeldinger med status 200 som feil. Fasit sier hva som ikke svarte, bygger stedet én gang til, og sammenligner ikke et kart som mangler kilden. `--oppdater` rører heller ikke fasiten for et slikt sted. Appen er uendret bortsett fra at Utvikler-fanen viser årsaken når oppslaget feiler.

---

## 2026-12-30 — v10.2.3: Høyde over havet på alle knappenålene

Trykker man på en knappenål i 3D, sier kortet nå høyden over havet, også for hytter, steder, kulturminner og turens egne punkter. Før sto den bare på topper som hadde høyden i kartdataene. Innsjøer viser det samme tallet som står på vannet i kartet, og resten leses av høydemodellen under nåla. Mangler kartet høydedata der, står det ingen høyde. Info- og filterknappen skjules mens kortet er åpent, og kortet tar plassen deres i stedet for å ligge oppå dem.

---

## 2026-12-29 — v10.2.1: Vipp kartet opp med to fingre

Drar man oppover med to fingre, reiser kartet seg i 3D akkurat der man står, og et raskt sveip ned legger det flatt igjen på samme sted. Snarveiene viser fem i første rad: GPS, Rute, 3D, Mål og Runde; resten kommer fram med et trykk på håndtaket eller et drag, og egen rekkefølge beholdes. «Valg» har tre faner, Vis, Stil og Del, og personlige innstillinger ligger for seg under «Preferanser». Ruta har fått en høydeprofil som farger den etter hvor bratt den er, og en finger på profilen flytter et merke langs stien. Punkt-arket sier når på dagen sola når stedet, og Sollys i 3D regner nå med fjellene inntil 20 km utenfor kartet. Skyggene i 3D er samtidig rettet fra kartnord til sann nord, og ringen rundt himmellegemene har riktig størrelse på høykant. Trærne i 3D vokser først fram når man zoomer tett inn eller velger en knappenål, så de ikke dekker stier og terreng. Brukerveiledningen i «Om Lende» beskriver alt det nye.

---

## 2026-12-29 — v10.2.0: Terrenget lever i 3D, og kartet svarer på høyde

3D-visningen er ikke lenger et ferdig skyggelagt bilde lagt over landskapet. Lys og slagskygger regnes i sanntid av høydemodellen, kotene tegnes skarpt i hver avstand, vannet speiler himmelen og har strandlinjer, og skog og hus vokser opp av vektorkartet. Kartet reiser seg fra flatt ark når 3D åpnes. «Sollys» viser hvordan skyggene flytter seg gjennom dagen, for i dag, 21. juni og 21. desember. Fjell utenfor kartet er ikke med. Kurvene står på fra start i 3D. I 2D-kartet gir punkt-arket «Høydelinje»: alt som ligger omtrent like høyt som punktet, som én strek man kan dra opp og ned. Lagene i «Detaljer» vises med sitt eget kartsymbol og en hake når de er på. Stedsnavnene er lesbare også når hele arket er i bildet, og pilene på arkkanten er roligere.

---

## 2026-12-24 — v10.1.6: Tellere og ledetekster tåler stor tekst

Tellerne i «Mine kart» (stier, stedsmerker, stjerner) har en minstebredde og krymper ikke lenger, så en teller blir aldri klippet. Får ikke tellerne og de tre knappene (last ned, nytt navn, slett) plass på samme linje ved stor tekststørrelse, går knappene samlet ned på en egen linje. I punkt-arket står ledeteksten (Høyde, Nærmest, Kartdata, Vær …) nå over verdien den beskriver, så verdien får hele bredden.

---

## 2026-12-24 — v10.1.5: Stranda heter bukta den ligger i

En navnløs strand ved sjøen får navnet på bukta, pollen, vika, kilen eller vågen den ligger i (innen 600 m), foran både nærmeste sjønavn og nærmeste sted på land. Sjønavn-laget bærer også nes, grunner og skjær, og kartet skiller dem ikke fra bukter, så det er navnet som avgjør. Ved en innsjø eller elv går vannets eget navn fortsatt først; bukta brukes der vannet er navnløst.

---

## 2026-12-24 — v10.1.4: Ingen strand heter «uten navn»

En navnløs strand ved en elv får elvas navn: elveflata bærer sjelden navn selv, så navnet hentes fra senterlinja som går i den (innen 300 m). Har vannet ikke noe navn — en navnløs tjern, fjorden eller havet uten et sjønavn i nærheten — eller ligger stranda ikke ved noe vann i kartet, heter den det nærmeste stedsnavnet. «Strand uten navn» og «Strand ved sjøen» er borte fra søket.

---

## 2026-12-24 — v10.1.3: Navnløse strender heter det vannet heter

En strand uten eget navn står nå med navnet på innsjøen, tjernet eller fjorden den ligger ved, i stedet for «Strand uten navn» (ved sjø uten navn: «Strand ved sjøen»). Linja under viser hvor lang stranda er, målt som største avstand mellom to hjørner i flata, både i søkelista og i markerings-brikka på kartet. «Spør Lende» i markerings-brikka står på en egen linje under navnet, så navnet får hele bredden.

---

## 2026-12-24 — v10.1.2: Søkeordet «strand»

Søket i kartet har fått søkeordet «strand» (også «strender», «badeplass» og «badestrand»), som lister strendene i kartet. Hver rad viser navnet på vannet stranda ligger ved: innsjøen, tjernet eller elva innen 150 meter fra strandkanten, og ved sjøen nærmeste sjønavn, ellers «Sjøen». Har vannet en NVE-målestasjon som måler vanntemperatur (i vannet eller innen 500 meter fra strandlinja), står siste måling på raden, for eksempel «17,3 °C i vannet». En måling eldre enn to døgn vises ikke. Temperaturen hentes når søket åpnes, gjennom samme cache som målestasjons-laget, og virker uten at laget er slått på. Strender uten navn i OpenStreetMap står som «Strand uten navn». Søket på et strandnavn gir nå stranda som egen rad ved siden av stedet med samme navn. Tipset om søkeordet vises bare i kart som har en strand. Strendene i naboflisene er ikke med i lista; den dekker aktiv flis. Regningen bor i `lib/strandSok.js`, og stasjons-cachen er trukket ut i `lib/hydroMaaling.js`.

---

## 2026-12-24 — v10.1.1: Varsel før kartet utvides, og skjøtene mellom fliser

Med «Utvid kartet av seg selv» på gikk det flere sekunder fra kartet lå i ro til bygget startet, uten at noe på skjermen sa at det var på vei. Nå viser pila i retningen som står for tur seg fram så snart kartet har ligget i ro halvannet sekund: den pulserer utover, og pilla står framme med retning, antall fliser og «utvides snart». Varselet står mens dataene lastes ned og til bygget starter, og går bort i det kartet flyttes. Et trykk på pila bygger med en gang, som før. Pilla festes til skjermkanten når pila står helt i siden, så teksten ikke klippes — det gjelder også når man holder på en pil. Med redusert bevegelse står pilla uten puls, og skjermlesere får beskjeden som en statuslinje.

To feil i skjøten mellom fliser er rettet. Høydekurvene sluttet 10–30 meter fra flis-kanten på hver side, fordi kurvene ble regnet av flisas egne celler og kanten klippet bort. Høydedata hentes nå med én celle ekstra rundt utsnittet (`fetchDEMMedKant`, lagt ved DEM-et som `kant`), kurvene regnes over kanten og klippes mot utsnittet (`klippLinje`). To nabofliser bruker dermed de samme cellene i skjøten, og kurvene ender i samme punkt. Det gjelder fliser bygd fra og med denne versjonen: en eldre flis må bygges på nytt for å møte naboen. Ligger den ene flisa ved kysten, har den finere høydedata (5/10 m mot 20 m), og da møtes kurvene bare omtrent (målt til 9 m i median).

Stedsnavn ble klippet i flis-kanten, fordi hver flis er en nestet SVG som klipper alt den inneholder. Lagene som bare bærer tekst løftes nå ut i et eget, uklippet navnelag per flis (`svg[data-navnelag]`, `loftNavn` i `flis.js`), og navnelagene står etter alle flisene. Et navn som stikker ut over kanten står helt, oppå naboflisa. Dette gjelder alle kart, også lagrede. Eksporten legger navnene tilbake i flisa, så fila er som før.

---

## 2026-12-23 — v10.1.0: Autofliser — kartet kan utvide seg selv

Ny preferanse, «Utvid kartet av seg selv», av som standard. Med den på bygges flisene utenfor en arkkant uten et trykk: står en kant i bildet (ikke i oversikt), er OSM og høydedata for flisene alt varmet, og kartet har ligget i ro 2,5 sekunder til, bygges det pila i den retningen ville bygd. Regelen bor i `lib/autoBygg.js` og bygget er `extendMap` med `auto`: samme fliser og samme port som pila, men ingen panorering, og meldingen er «La til N utsnitt mot øst». Den bygger hele raden eller kolonnen, så arket holder seg firkantet; en rad på over fire fliser står til pila.

Tre grenser holder det i sjakk. Høyst tolv fliser per økt. Kartet må flyttes mellom to autobygg, ellers ville et ark der kanten fortsatt står i bildet vokst av seg selv. Og X-en på bygge-chipen stopper autobygget til kartet åpnes på nytt. Ingenting bygges uten nett eller med datasparing på. Flisene merkes `autoBygd`, så ryddingen fra v10.0.4 gjelder dem: usett i sju dager og arket nær taket. Pilene virker som før, og er skjult mens et autobygg går, som under et pil-bygg.

Prøvd i Chromium (uten GPU) på et 3 × 3-ark ved Vardåsen: tre fliser bygd uten trykk på 17 sekunder, merket `autoBygd`, og arket sto stille de neste 15 sekundene. Ikke prøvd på telefon. Røyktesten måler bryteren; selve bygget krever nett og er ikke i CI.

---

## 2026-12-23 — v10.0.4: Kartflata slipper fliser langt fra utsnittet

Første del av forarbeidet til autofliser (v10.1.0), og ingenting bygges automatisk ennå. Målingene i v10.0.3 viste at en flis som bare ligger i kartflatas indeks koster 11–22 MB, og at et fullt byark er 600 MB i rendereren. Nå står bare flisene nær utsnittet i indeksen (`lib/arkRekkevidde.js`): en flis hentes inn fra lagringen når utsnittet er innen en kvart flisbredde fra den, og tas ut når den er over tre kvart unna. Høydemodellen følger flisa, så den står heller ikke utpakket for fliser utenfor rekkevidde. Målt med `npm run probe:autofliser` på ark med 16 fliser à 8 km: Oslo 604 → 355 MB og Vardåsen 383 → 271 MB, med tre fliser i indeksen. Arkets grenser, lende-pilene, søket og «Fyll hullene» regner fortsatt med hele arket. Stifinneren, 3D og eksporten trenger alle flisene og holder arket helt mens de er i bruk (`holdHeleArket`); å følge en rute gjør det ikke. Oversikten viser hele arket og holder derfor alt, som før. En flis som kommer inn igjen får relieffet regnet på nytt, og under en rask panorering kan en flis stå tom et øyeblikk før den er hentet.

Auto-bygde fliser har fått et eget merke (`autoBygd`, ved siden av `isAuto`, som også pil-bygde fliser har) og en ryddingsregel: når arket er innen to fliser fra taket, slettes auto-bygde fliser på dette arket som ikke har stått i bildet på sju dager, eldst først. Fliser brukeren har bestilt og andre ark røres ikke. Ingenting setter merket før v10.1.0, så regelen er enhetstestet, men har ikke slettet noe i appen. `royk:kartflate` måler nå at fjerne fliser står utenfor indeksen og kommer inn når utsnittet flytter seg dit.

---

## 2026-12-23 — v10.0.3: OSM-fliser til MCP-serveren, og målingene før autofliser

Deploy-loggen for v10.0.1 bekreftet det `bygg_kart` nå melder selv: `flisFeil: "OSM-manifest: HTTP 404"`. Et vanlig `fetch` fra `lende-mcp` til `lende-proxy` når aldri fram, fordi Cloudflare ikke ruter workers.dev-adresser mellom Workere på samme konto — så MCP-serveren var alltid på Overpass, og bygde N50-arket hver gang Overpass var nede. `cloudflare/mcp-worker/wrangler.toml` har nå en service-binding (`PROXY` → `lende-proxy`), og flis-henteren tar imot en egen `hent` i stedet for `fetch` (`hentOsmFraFliser` → `fetchOsm({ flisHent })` → `buildMapHeadless({ osmFlisHent })`). Med egen `hent` går hentingen utenom flis-workeren, som ikke kan ta imot en funksjon. Røyktesten etter deploy krever at OSM kom fra flisene: de er våre egne, så det er en port, mens Overpass fortsatt ikke er det. 
Målingene v10.1.0 (autofliser) venter på er tatt, og står i `docs/PLAN_V10.md`. `npm run probe:autofliser` bygger ekte 8 km-fliser og åpner ark på 1–16 av dem i mobil-Chromium: en flis som bare ligger i kartflatas indeks koster 11–22 MB minne (løsrevne DOM-elementer og utpakket DEM, nesten ingenting i JS-heapen) og 4,5–6 MB lagring, og et fullt byark er 600 MB mot 270 for én flis. Det som utløser et bygg kan ikke måles i lab, så appen teller det i felt: hver flis regelen bak nabo-varmingen peker på, hver flis som bestilles med en pil, og hvor mange av dem regelen hadde pekt på først. Tallene står i Utvikler-fana («Autoflis-regelen»). Ingenting bygges automatisk.

---

## 2026-12-23 — v10.0.2: Minimerknapp på rutevalgene, nøytrale paneler og opprydding før autofliser

Rute-panelet (Stifinner og Runde) har fått en minimerknapp ved siden av krysset: panelet legger seg sammen til en pille med rutas farge, lengde og tid, og kartet zoomer inn så den valgte ruta fyller skjermen. Et trykk på pilla henter rutevalgene tilbake, og rutene kan fortsatt byttes ved å trykke på dem i kartet. Har man selv flyttet kartet i mellomtida, står utsnittet i ro. Alle modus-panelene på kartet — måling, rutevalg, «Følger rute», nærhetsvarsel, søketreff og stedsmerke-indikatoren — har nå samme nøytrale flate som knappene og info-chipene (`.modus-panel` i `MapModeChips`), og i 3D har nålefilteret og kryss-boksen samme mørke flate som Info-pilla; gult står igjen bare på primærknappen og haken, og rutene beholder fargeprikken sin. Tre småting er rettet: fasiten skriver ikke lenger «ingen brudd, ingen avvik» når ingen kart lot seg bygge, og når den sammenligner to kjøringer (`--mot`, fliser mot Overpass) melder den et kart som «ikke målt» i stedet for avvik når en av kjøringene bygde det uten høydedata eller referansen mangler det — Kartverket fikk tidsavbrudd på to kart i referansen, og OSM-bakens port sto rød på 200 km høydekurver som ikke har noe med OSM å gjøre, deploy-røyktesten for MCP-Workeren maskerer hvert token i lista (GitHub maskerer bare hemmeligheten som helhet, så fil-adressene i svaret sto med `?token=` i loggen — tokenet bør byttes), og toleransen for den gamle kartflata er fjernet (`#ghost-tiles`, `data-ghost-layer` og de bakte `.is-zooming`-reglene, som ingenting produserer lenger). Opprydding: en engangs-lint fant rundt sytti ubrukte navn — 34 importer og destruktureringer i `MapView`, ubrukte importer i composables, scripts og tester, bygge-låsen `autoMapArmed` som bare ble skrevet og aldri lest, `leggTilSpokelse` i `useArkFliser`, `pruneAutoTiles` med `selectTilesToEvict` og `tileDistance` (ukalt fra v8.0.6), `computeSlope`, `pathAttrsForIsomCode` med tre private hjelpere, `bboxOverlapper` og tre test-kroker uten tester — og en dobbel `Vector3`-import i `freeRig.test.js`. Det finnes ingen rester av betaen, ingen hoppede tester og ingen kildefiler uten bruker.

---

## 2026-12-23 — v10.0.1: MCP-serveren venter ikke lenger på et Overpass som henger

`bygg_kart` fra MCP-serveren har nå en frist på 45 sekunder for OSM-dataene (`OSM_FRIST_FALLBACK_MS` i `mcp/headless.js`, flisene og Overpass til sammen). Går den ut, bygges kartet av Kartverkets N50-data og svaret sier `utenOsm: true`. Uten fristen ventet bygget til Overpass hadde gitt opp av seg selv, fire forsøk à 60 sekunder, og det er lenger enn noen klient venter: «Deploy MCP-worker» var rød ni ganger på rad fra 22. desember, hver gang fordi røyktestens `bygg_kart` gikk ut på tid etter 180 sekunder. Etterliknet i Node med flisene nektet og et Overpass som aldri svarer tok bygget 266 sekunder før endringen og 57 etter (12 av dem er tetthets-sonderingen, som også spør Overpass). Fristen gjelder bare `osm: 'fallback'`, som MCP-verktøyene bruker; fasit og probene ber om `krev` og venter som før. Svaret fra `bygg_kart` har et nytt felt, `osm: { kilde, flisFeil, feil }`, som sier hvem som svarte og hvorfor de andre ikke gjorde det, og røyktesten etter deploy skriver linja i loggen og gir en advarsel når kartet ble et N50-ark. Det er også første gang vi kan se om MCP-Workeren når de bakte OSM-flisene; et kall fra én workers.dev-Worker til en annen blir trolig nektet, og da er Workeren alltid på Overpass. Worker-versjonen er 2.4.1.

---

## 2026-12-23 — v10.0.0: Kartflata er byttet — bare utsnittet tegnes

Kartet du ser er nå den virtualiserte kartflata fra betaen, og den er appens eneste (steg 7 i `docs/PLAN_V10.md`, som dermed er levert). Hele arket ligger i en indeks, og bare det som står i utsnittet settes inn i tegningen, så et stort ark med mange utsnitt er like lett å flytte på som et lite. Bryteren «Ny kartflate» i Preferanser er borte, sammen med den gamle flata: sju composables (`usePinchZoom`, `usePanGrenser`, `useGestPerf`, `useNavnLod`, `useViewportCull`, `useReliefRender`, `useGhostTiles`), `lib/viewportCull.js`, `lib/ghostFeste.js`, `byggVertSvg` og hindrings-hjelperne i `labelDeclutter`. `beta/` er slettet, og `/beta/` sender til forsiden. Ytelsesporten fra betaen kjører nå mot appen (`npm run royk:kartflate`): ni fliser med berøring, noder i DOM-en og skrivinger per bilde, og utsnittet sammenliknet med hele arket piksel for piksel — det siste avløser `paritet:beta`, som målte de to flatene mot hverandre. Røyktesten kjører én gang i stedet for to (97 sjekker); de tre sjekkene som målte den gamle flatas culling og gest-modus er slettet, og sjekken som tok samme fil fra begge flatene sammenlikner nå eksporten med kartfila. Sjekkene for at navn viker for snarvei-raden stiller utsnittet selv, fordi navnevalget i oversikten avhenger av hvor forrige sjekk forlot kartet. Utvikler-fana viser «I DOM-en: X / Y elementer». «Om appen» forteller om kartflata, og `CLAUDE.md` er ryddet. Lagrede kart og innstillinger er urørt.

---

## 2026-12-23 — v9.0.72: Eksporten og 3D-teksturen tar hele arket fra den nye kartflata (v10, steg 6)

Fila du lagrer eller skriver ut fra den nye kartflata (Preferanser → «Ny kartflate») er nå hele arket, med navnene vannrett, og den er lik fila fra den gamle flata (steg 6 i `docs/PLAN_V10.md`). På den nye flata står bare utsnittet i DOM-en og aktiv flis er en nestet `<svg>`, så klonen fikk bare det som sto i bildet, navnene i skjermens vinkel, og en rot uten SVG-navnerom — PNG og PDF lot seg ikke lage av den. Eksporten monterer nå hele arket mens klonen tas (`kf.medHeleArket(fn, { grader })`, som også reiser navnene mot vinkelen fila får), og `pakkUtArk` i `lib/kartflate/eksport.js` gjør klonen til et flatt ark i kartfilas form. 3D fikk arket som ÉN flis klippet til aktiv flis, så naboflisene manglet i terrenget; nå får den én flis per flis, hver med arkets `<defs>` og stilark. To nye røyk-sjekker: «eksporten er den samme fra begge kartflatene» tar samme fil fra begge, zoomet inn og vridd, og sammenlikner lag, navn og bilde (45 lag og 528 navn like, 0,11 % av pikslene ulike), og «3D-teksturen får hver flis i arket som et eget bilde» lagrer et kart med en naboflis og leser bildene teksturen bygges av. «Eksport av rotert kart» er ute av ventelista, som nå har tre sjekker: de som måler det kartflata erstatter.

---

## 2026-12-23 — v9.0.71: Det som leser hele arket, finner hele arket på den nye kartflata (v10, steg 5)

På den nye kartflata (Preferanser → «Ny kartflate») står bare utsnittet i DOM-en, og fem ting som spurte «hva finnes i arket?» fikk derfor bare svar om det som sto i bildet (steg 5 i `docs/PLAN_V10.md`). Søket fant ikke kulturminner utenfor utsnittet, Stjerner-fana i «Lagret» manglet navnet på dem, «Nærmeste parkering» lette bare i bildet, kulturminne-reserven la et andre lag oppå de innbakte ikonene, og 3D fikk bare stiene, hindrene, kirkene og kulturminnene som tilfeldigvis sto montert da den ble åpnet. De fire første leser nå kartfila slik den er lagret; 3D holder hele arket montert mens lagene leses (`medHeleArketAsync` — den gamle holdt det bare så lenge et synkront kall varte, og 3D-lesingen venter på en import først). Det som monteres da, er også det som er slått av: avslåtte lag og navn står skjult i DOM-en, som på den gamle flata, så 3D-stinettet og naboflisenes navn ikke følger hva som tilfeldigvis er synlig i 2D. Naboflisenes navn når 3D på den nye flata, og flis-forskyvningen regner bort det halve meteret flisene blør ut over cellen sin — stier og hindre lest fra en naboflis lå en halv meter feil på begge flatene. To nye røyk-sjekker kjører på begge flater: én som legger kulturminner og en parkering i hjørnene, zoomer inn på midten og spør søket, Stjerner-fana, «Nærmeste», reserven og 3D; og én som trykker på lagene som tegnes over arket — kulturminne-reserven, målestasjonen, GPS-sporet og innsjø-knappen — og ser at de følger kartet. 3D-delen er verifisert rød uten rettingen (0 av 2 kulturminner).

---

## 2026-12-23 — v9.0.70: Nye kart bygges på den nye kartflata (v10, steg 4)

Et nytt kart kan bygges og vises på den nye kartflata (Preferanser → «Ny kartflate») med samme trinn som før: terrenget straks, så stier, veger og vann fra Kartverket, så OpenStreetMap-arket — uten at kartet lastes på nytt og uten at utsnittet flytter seg (steg 4 i `docs/PLAN_V10.md`). `npm run royk:n50ark` bygger nå også gjennom appen, med «Kart der du står» fra hovedmenyen, og kjøres på begge flatene i CI: terrenget står før stiene er hentet, arket byttes inn uten omlasting, kameraet blir der brukeren flyttet det mens bygget pågikk, banneret sier hva kartet viser når OpenStreetMap ikke svarer, og «Prøv på nytt» åpner det nye kartet i samme zoom. To feil på den nye flata er rettet: et hjul-hakk mens kartet fløy inn ved åpning ble kastet, fordi flyturen fortsatte til målet sitt, og en naboflis som fikk OpenStreetMap-arket sitt i bakgrunnen ble stående med Kartverket-arket, fordi flisa hadde samme id og plass som før. Med bryteren av er appen uendret.

---

## 2026-12-23 — v9.0.69: Kartflata står i appen, bak en bryter (v10, steg 3)

Kartflata fra betaen kan nå åpne kartene i selve appen (steg 3 i `docs/PLAN_V10.md`). Preferanser → «Ny kartflate» slår den på for neste kart du åpner; med bryteren av er appen den samme som før. Planen er lagt om på ett punkt: stegene bygges ikke lenger i betaen for å byttes inn til slutt. MapView åpner arket i kartflata (`useKartflate`), og panelene, arkene, overleggene, Stifinner, søket og 3D er appens egne og kjører mot den virtualiserte SVG-en. Gestene, navnevalget, skjulingen utenfor utsnittet, relieffet og mosaikken (`useArkFliser`) er kartflatas; det som leser hele arket, som søkeindeksen, leser den parsede kartfila. Målestokken er appens egen røyktest: `npm run royk -- --flate=ny` kjører de 96 sjekkene mot den nye flata, og `royktest.yml` kjører hver del på begge flatene. 92 er grønne, og fire står på en venteliste med grunnen: tre måler den gamle flatas egne mekanismer og slettes med den, og eksport av rotert kart hører til steg 6. Fire feil kom ut av at appens sjekker ble kjørt mot kartflata, og alle er rettet: betaen hvilte i rutenett-nord og ikke i sann nord, slik v9.0.68 sa (`kamera.nord` ble 0); navnene sluttet å stå vannrett under en langsom vridning, fordi budsjettet målte tida mellom to skrivinger og ikke bildet som maler dem; høydetall på navnløse topper, skilt og småbygg vek ikke for snarvei-raden; og kameraet tok trykkene til knapper som ligger på kartet. Eksporten er ikke ført over til den nye flata (et rotert kart gir skjeve navn i fila), og bygging av nye kart er ikke prøvd på den: det er steg 6 og 4.

---

## 2026-12-22 — v9.0.68: Kartflata tegner som appen, målt i piksler (v10, steg 2)

Kartflata (`src/lib/kartflate/`, betaen på `/lende/beta/`) har fått appens uttrykk, og en ny måling holder det der (steg 2 i `docs/PLAN_V10.md`). `npm run paritet:beta` åpner samme kart i appen og i kartflata, flytter appen med berøring til fem utsnitt og sammenlikner bildene piksel for piksel: største avvik uten navn er 0,02 % (tak 1 %), og målingen går i CI. Inn i kartflata kom relieffet (skarpt som vektorbånd fra appens egen worker, mjukt som ett bilde per flis, med styrke-skyv i betaen), tema-bytte som maler paletten først og relieffet etterpå, hvile i sann nord som i appen, og appens navnebudsjett — tallene bor nå i `lib/navneLod.js`, som både appen og kartflata leser. Pariteten fant en feil i APPEN: den åpne bakgrunnen på ark med ekte N50-skog (v5.26.0) nådde aldri aktiv flis, bare naboflisene, fordi monteringen bygger SVG-rota på nytt uten `data-areal`. Den er rettet, så slike kart får den lysere bakgrunnen på hele arket. Oversikten er lettere: sporing i Chromium viste at nettleseren går gjennom alt som står montert i hvert bilde der kartet flytter seg, og at ingen CSS-grep endrer det, så under zoom 0,5 (bare på en mosaikk) monteres ikke punktsymboler under 8 px og streker under 0,75 px. Ni fliser i oversikt gikk fra 35 700 til 14 500 noder med 0,09 % av pikslene endret, og et bilde under panorering fra 62 til 43 ms med CPU 4×. Røyk-sjekken «zoom rører navn-LOD» telte hus som med vilje viker under dokka, og var rød hver gang et hus tilfeldigvis sto der; den teller dem ikke lenger.

---

## 2026-12-22 — v9.0.67: Kartflata er en modul (v10, steg 1)

Betaens kartflate er flyttet ut av `beta/` og inn i `src/lib/kartflate/`, så appen kan ta den i bruk senere (steg 1 i `docs/PLAN_V10.md`). Mappa har indeksen (`virtuellArk.js`), kameraet med gestene, flis-byggeren og inngangen `apneKartflate`, som får to elementer og gir tilbake fliser inn og ut, lag, tema, hendelser (`endring`, `ro`, `trykk`, `montert`), omregning mellom skjerm og kart, og overleggs-lag andre kan tegne i. Modulen rører ingenting utenfor de to elementene; en test holder `document` og `window` ute av mappa. `beta/visning.js` er nå bare sida rundt: knapper, søk, posisjon og linjal. Betaen ser ut og oppfører seg som før. Nytt i modulen er at en naboflis kan tas ut igjen, og at et trykk meldes med punktet i arkets meter. `npm run royk:beta` har fått ytelses-porten planen lovet. Den teller noder og DOM-skrivinger med en MutationObserver, ikke millisekunder: et kort drag skriver ingenting i arket, et langt drag monterer i høyst fem bilder, ingenting står montert utenfor den ytre margen etter fem drag, og DOM-en har bare skjelettet og de monterte bladene. Mappa er holdt ute av røyk-kartets cache-nøkkel, som 3D-motoren: stegene mot v10 rører kartflata, ikke arket. Enhetstesten `createMapFlow.flow.test.js` hentet dessuten ekte OSM-fliser fra proxyen og feilet når den svarte tregere enn fire sekunder; flis-klienten er nå mocket der.

---

## 2026-12-22 — v9.0.66: Betaen zoomer som appen, og planen for v10

Knipe-zoomen i betaen (`/lende/beta/`) var urolig. Tre ting er rettet, alle målt med syntetiske to-finger-gester i Chromium. Et vanlig knip vrir ikke lenger arket: fingrene dreier seg alltid litt mens man kniper, og betaen slapp rotasjonen løs når den samlede vridningen passerte 11,5° — et knip med 18° vri i fingrene etterlot kartet 6,3° på skrå. Nå regnes knipet én gang per bilde, og vridning under 1,5° per bilde kastes, som i appen; en bevisst vridning roterer fortsatt. Fingeren som blir igjen når den andre løftes drar ikke lenger kartet med seg (50 px målt, nå 0). Og man kan zoome ut til hele arket står i skjermen: gulvet var der arket dekket flata, så et kvadratisk ark på en stående telefon kunne aldri ses i full bredde, og et knip mot gulvet eller nær arkkanten dyttet kartet bort fra fingrene. Grensene gjelder nå skjermens midtpunkt med en halv flis slakk, som i appen, og en vridning endrer ikke lenger zoomen (9,8 % målt). Tilbakesvinget mot nord etter en liten vridning er borte. `docs/PLAN_V10.md` er planen eieren har godkjent for v10: kartflata byttes med den virtualiserte i åtte steg, panelene blir stående. `npm run royk:beta` har fått tre sjekker for knipet, nekter å kjøre mot en forhåndsvisning som står igjen på porten, og stopper sin egen. Røyktesten er også rettet: proben som avgjør om Kartverkets høydetjeneste er nede, spurte en fast adresse, og Kartverkets egen cache svarte 200 på den mens hver ekte henting ga 503. Den spør nå om et nytt utsnitt hver gang. De to relieff-sjekkene, som trenger et DEM appen henter fra Kartverket under kjøringen, hoppes over med et varsel på samme vilkår som N50-ark-sjekken: appens logg sier at hvert endepunkt feilet, og proben får 5xx eller ingen forbindelse. `docs/PLAN_V10.md` har fått «Etter v10»: autofliser som supplement til pilene vurderes i v10.1.0. Røyktestene starter dessuten vite direkte og ikke gjennom `npx`: `kill()` stoppet bare `npx`, så serveren kunne stå igjen på porten. N50-røyken og beta-røyken delte port 5189 og kjører etter hverandre i samme jobb, så beta-røyken (som nekter å kjøre mot en opptatt port) falt når den forrige serveren ikke rakk å dø. Betaen har nå port 5190, og N50-røyken stopper serveren sin også når den selv krasjer.

---

## 2026-12-22 — v9.0.65: 404-side med en logo man kan dra i

En ukjent adresse under `/lende/` ga en helt tom side: GitHub Pages svarer med en kopi av appens `index.html`, appen startet, men ruteren hadde ingen rute for stien. Nå fanger en oppsamlingsrute alt som ikke finnes og viser «Siden finnes ikke» med adressen, en knapp til forsiden og hovedmenyen. Siden har en stor Lende-logo der kurvene kan redigeres som i et glyfverktøy: et trykk på et punkt gjør det til en firkant og viser to hendler på hver sin arm, punktet kan dras, og hendlene endrer kurven på begge sider. Piltastene gjør det samme (Shift gir større steg), og «Tilbakestill» gir logoen tilbake. Visningen ligger i oppstartsbunten, så den også virker uten nett. Røyktesten godtar dessuten ikke lenger et Vardåsen-kart bygd med syntetisk høydemodell som «det ekte kartet»: Kartverkets WCS var nede under CI-kjøringen, byggeskriptet falt stille til syntetisk DEM, og kartet ble både brukt og lagt i cachen, så relieff-sjekkene feilet på et ark uten høydedata (`harEkteDem` i `scripts/kartcache-nokkel.mjs`, med tester). N50-ark-røyken (`royk:n50ark`) hopper av samme grunn over med en tydelig melding når WCS-en svarer 5xx eller ikke i det hele tatt (`scripts/wcsProbe.mjs`); avviser tjenesten forespørselen, er feilen vår, og testen står rød som før.

---

## 2026-12-22 — v9.0.64: Beta med virtualisert SVG (`/beta/`)

En egen, avkledd utgave av kartet ligger på `/lende/beta/` — ren HTML, CSS og JS uten Vue og Tailwind, bygget ved siden av appen og med samme lagring, så kartene i «Mine kart» åpnes begge steder. Arket leses inn og indekseres i minnet (`src/lib/virtuellArk.js`), og bare det som ligger i utsnittet står i DOM-en; resten hentes inn på sin opprinnelige plass i tegnerekkefølgen når man panorerer, og tas ut igjen bak en margin. Betaen har panorering med treghet, kniping og vridning med to fingre, dobbelttrykk, GPS, søk, tema og lag — ikke 3D, Stifinner, relieff eller arkene. Målt i Chromium med 4× CPU-struping på en 412 px-skjerm: Vardåsen 8 km åpner på 1,0 s mot 2,7 s, og hovedtråden er blokkert 0,1 s mot 1,3 s i en panorering og 0,1 s mot 2,9 s i en zoom. På et 3 × 3-ark er tallene 1,5 s mot 30 s (pan) og 0,6 s mot 43 s (zoom). Røyktesten `npm run royk:beta` trykker seg gjennom betaen med berøring og går i CI. Service workeren gir beta-siden sin egen plass i skall-cachen, så den aldri bytter ut appens.

---

## 2026-12-19 — v9.0.63: Fotball- og skøytebaner som eget kartlag

Fotballbaner (`leisure=pitch` + `sport=soccer/football`) og skøytebaner (`leisure=ice_rink`, eller bane med `sport=ice_skating/ice_hockey/bandy/speed_skating`) er skilt ut av «Idrettsanlegg» som eget lag, «Fotball- og skøytebaner», default PÅ i alle kartstiler og med teller i Detaljer-fana. Banen er et landemerke man orienterer etter, mens resten av anlegget er dekkende flate som de fleste stilene skjuler. Fotballbanen tegnes gressgrønn med mørkere kant, skøytebanen islys blå. Nye koder 517/518 ligger rett over 513 i bunn-laget. `ice_rink` er lagt til OSM-utvalget og kommer med i de bakte flisene ved neste månedlige bake; kart må bygges på nytt for å få laget.

---

## 2026-12-19 — v9.0.62: NVE-raden i 3D kan lukkes

Raden med NVE-målinger i innsjø-visningen har fått samme X som værraden og nordlyset. Et trykk tar den bort for resten av økta i 3D.

---

## 2026-12-19 — v9.0.61: Dykket i 3D er lysere, og vannlinja står tydelig

Under vann var alt mørkeblått, og land og flate forsvant i disen. Vannet har nå en lysere, grønnblå tone, sikten er lengre, og mørke-overlegget er senket fra 0,3 til 0,12. Disen på terrenget regnes bare av den delen av sikt-linja som går gjennom vannet, så land over flata står klart når man ser opp. Strandlinja tegnes utenfor disen og tykkere sett nedenfra, flata er et lysere tak, og stjernehimmelen skjules under vann.

---

## 2026-12-19 — v9.0.60: Søketipset tilbake som i v9.0.58

Endringen i v9.0.59 er tatt tilbake etter ønske: tipset står uten «Tips:»-prefiks, og «Flere søkeord» er igjen en egen knapp under tipset.

---

## 2026-12-19 — v9.0.59: Søketipset med «Tips:» og «Flere søkeord» som lenke

Søketipset starter med «Tips:» i fet skrift, og «Flere søkeord» er en lenke i slutten av tipset i stedet for en egen knapp under det. Den utfoldede lista har overskriften «Søkeord:» og en «Færre»-lenke under. Panelet blir lavere, og tipset leses som én setning.

---

## 2026-12-19 — v9.0.58: Landskapsvernområder i natur-lista

«natur» i søket tar nå med alle verneområdene Naturbase har i kartets utsnitt — landskapsvernområder, naturreservater, biotopvern, marine verneområder og naturminner — med verneformen som undertekst. Landskapsvernområdene manglet fordi kartet bare tegner naturreservat-navnene fra OSM. Områdene hentes når søket åpnes (cache i 30 dager, tipset venter ikke på dem), et område som alt står som navn i kartet eller som nasjonalpark listes ikke to ganger, og treffet legges midt i kartet når området dekker det, ellers på grensa nærmest midten. Foreslått vern er ikke med. Lista følger også med i en delt `.lendekart`-fil, så den virker offline.

---

## 2026-12-19 — v9.0.57: Søketips, «Flere søkeord» og lister for kulturminner, NVE og natur

Søkepanelet viser nå ett søketips når det åpnes, et nytt hver gang, og «Flere søkeord» lister alle søkeordene kartet har innhold for — et tips om en liste som ville vært tom vises aldri. Tre nye lister: «kultur» (kulturminner og fredede kulturminner på kartet), «nve» (NVEs målestasjoner) og «natur» (naturreservater, biotopvern og nasjonalparker); lag-markørene leses når søket åpnes, så et lag som er slått på siden sist kommer med. Kartnavnet nederst heter «Dette kartet» og vises bare mens søkefeltet er tomt, så det verken hopper med trefflista eller tar plass fra tastaturet. Forklaringen på utledede parkeringsnavn står én gang under lista i stedet for på hver rad.

---

## 2026-12-19 — v9.0.56: Kartnavnet står nederst i søkepanelet

Søkefeltet og X-en står nå øverst i søkepanelet, så panelet åpner med fokus på søket. Kartnavnet har flyttet til bunnen av panelet med ledeteksten «Lagret kart» (var «Turkart»), litt mindre skrift og en egen, svakt lysere flate med kraftigere kant mot treffene over. Blyanten for å gi kartet nytt navn følger med. Røyk-sjekken måler rekkefølgen i panelet i stedet for piksel-avstander, så den holder også ved 200 % tekst.

---

## 2026-12-19 — v9.0.55: Søket slår sammen navnevarianter og tåler skrivefeil

Søket i kartet viste «Svarteputt» og «Svartputten» som to rader, fordi det bare fjernet treff med nøyaktig samme navn. Nå blir to vann innen 200 m med nesten samme navn (samme start, samme tall, liten redigeringsavstand) én rad med det offisielle N50/NVE-navnet og «Også kalt …» under, og søk på begge skrivemåtene finner den. Navnesøket tåler skrivefeil (én–to bokstaver i lengre ord), å/ø/æ skrevet som a/o/a og navn uten bindestrek. Treffene rangeres eksakt → starten av navnet → starten av et ord → inni → nesten likt, og nærmeste først innen hvert nivå. Navngitte vann viser «Tjern»/«Innsjø»/«Elv» og arealet i stedet for bare «Vann».

---

## 2026-12-19 — v9.0.54: Svarteputt får ett navn, ikke to

NVE har tjernet ved Dikemark som «Svarteputt», OSM som «Svartputten», og delbasseng-regelen fra v9.0.47 leste OSM-navnet som et eget delbasseng i NVE-flata — så begge navnene sto oppå hverandre. Et OSM-vann som dekker mer enn 70 % av kilde-flata er nå samme innsjø med en annen skrivemåte, ikke et delbasseng, og bare kildens navn vises. Dikemarkvannene (der OSM-vannene er 1–40 % av NVE-flata) er urørt.

---

## 2026-12-19 — v9.0.53: Verkensvannet står i sitt eget basseng

NVE leverer Dikemarkvannene som én innsjø med navnet «Verkensvannet», og navnet ble satt i bassengpunktet for hele flata — som havnet i Ulvenvannets del, oppå Ulvenvannet-navnet og med høyden to ganger. Når en kilde-flate har navngitte delbasseng fra OSM, flyttes nå kildens eget navn til OSM-vannet med samme navn (`lende:delvann = hoved` fra `delvannNavn`, brukt av `mapBuilder`), så hvert av de fire navnene står i sin egen del. Flater uten delbasseng er urørt.

---

## 2026-12-19 — v9.0.52: Ryddigere snarveier — Chat, Info og nye ikoner

Snarveien «Lende» heter «Chat», og «Hjelp» heter «Info» med i-ikon. Info-panelet har fått en «Om Lende»-knapp øverst, over tegnforklaringen. Den gamle Info-snarveien (punkt-arket på kartets senter) er fjernet — et hold i kartet gjør det samme — og med den long-press-tipset, som bare kunne nås derfra. En lagret rekkefølge mister id-en `info` av seg selv. «Runde» har fått pila snudd så den peker mot kl. 12, og «Merk» har et stempel i stedet for blyanten.

---

## 2026-12-18 — v9.0.51: naboflisene varmes før piltrykket

Står en arkkant i bildet og kartet har ligget i ro i halvannet sekund, eller holder man på en lende-pil, hentes OSM-flisene og probe-høydedataene for flisene pila ville bygd. Ingenting bygges før trykket; pilene er fortsatt eneste vei til en ny flis, og bygget som følger deler nedlastingene som alt pågår. Varmingen tar høyst fire fliser per runde, bare kardinale kanter (hjørner bare når man holder på pila), ikke i oversikt, ikke uten nett og ikke med datasparing på. Fliser som er varmet i økta kan nå bygges uten nett: OSM-manifestet leses fra cachen når nettet er borte, og offline-porten slipper gjennom et trykk der hver flis er varmet. Et slikt utsnitt mangler det som hentes live (NVE-innsjøer, Sjøkart, fin kyst-DEM), og toasten sier det. Automatisk bygging av nabofliser er vurdert på nytt og lagt bort igjen: arkene blir store uten at noen har bedt om dem, og minnet på telefonen er grensa.

---

## 2026-12-18 — v9.0.50: OSM-parsing i worker, forhåndshenting fra skjemaet og varme forbindelser

OSM-flisene hentes, pakkes ut, parses og slås sammen i en egen worker (`lib/osmFlis.worker.js` via `lib/osmFlisKlient.js`), og svaret kommer tilbake som JSON-tekst for det sammenslåtte utsnittet. Flisene dekker mer enn kartet, så hovedtråden parser 31 MB i stedet for 71 MB for Oslo 8 km — målt på server 1,25 s → 0,4 s på hovedtråden. Uten Worker (headless, MCP) går hentingen som før. I «Nytt turkart» hentes OSM-flisene og probe-DEM-et inn i cachene når utsnittet har stått stille i to sekunder (`forhaandshentKartdata`), ikke for standardsenteret og ikke med datasparing på; bygget som følger deler pågående nedlastinger i stedet for å starte dem på nytt. `index.html` har `preconnect` mot proxyen, Kartverket og NVE, og når menyen eller skjemaet åpnes fornyes håndtrykkene og OSM-manifestet hentes (`lib/varmNett.js`). Workeren og cachen er prøvd i Chromium mot etterlignede fliser; gevinsten av forhåndshentingen og `preconnect` er ikke målt på telefon.

---
## 2026-12-18 — v9.0.49: raskere høydekurver og stupkanter

Høydekurvene spores nå av vår egen `lib/hoydekurveSpor.js` i stedet for d3-contour: rutenettet leses én gang og hver celle legges under de nivåene den faktisk krysser, der d3 leste hele rutenettet på nytt for hvert nivå. Ringene er de samme — en test krever dyp likhet mot d3, og tre ekte ark (Rondane 8 og 16 km, Dikemark) er byte-identiske med før. Stupkantene tynnes (Zhang-Suen) bare over de bratte pikslene, og bratthets-terskelen leses rett av gradienten uten `atan` per celle. Målt på server: kurver 1,77 → 0,56 s og stup 0,98 → 0,39 s på Rondane 8 km; 2,6 → 0,77 s for kurvene på 16 km. Relieff-båndene og DEM-sjøen bruker fortsatt d3-contour.

---
## 2026-12-18 — v9.0.48: innsjønavn midt i bassenget, og navn på delbasseng

Navnet og høyden på en innsjø står nå der det er mest vann på alle kanter (`lib/vannEtikett.js`), ikke i tyngdepunktet — for innsjøer over 20 000 m², og alltid når tyngdepunktet ligger på land. Målt mot NVE: «Verkensvannet» på Dikemark er ÉN flate på 0,96 km² som også dekker Ulvenvannet og Svinesjøen, og etiketten lander nå i det vestre bassenget, 200 m fra land. OSM-vann som undertrykkes av en kilde-flate med et annet navn, gir fra seg navnet som et eget punkt (`delvannNavn` i `vannMerge.js`), så delbassengene får navn og høyde.

---
## 2026-12-18 — v9.0.47: større forhåndsvisning, fast knappetekst og vann-navn i vannet

Forhåndsvisningen i «Nytt turkart» går nå ut til kantene av skjemaet, fortsatt kvadratisk, og flislaget skaleres så utsnittsrammen alltid fyller det meste av bildet — ved store bredder lå rammen utenfor. «Lag turkart» beholder teksten sin mens kartet bygges; fremdriften står som en løpende strek og én linje under knappen. Navn og høyde på en innsjø flyttes inn i vannet når tyngdepunktet ligger på land eller på en øy (Dikemarkvannene: «Verkensvannet» sto i bebyggelsen mellom armene, og høyden ble lest av bakken der). Tegnforklaringen nevner ikke lenger v5.23.0 under Bygninger.

---
## 2026-12-18 — v9.0.46: trykk i kartet åpner «Lagret» på det du trykket på

Et trykk på et stedsmerke, en lagret sti eller et stjernemerket kulturminne i kartet åpner nå «Lagret» på riktig fane, med raden rullet fram og markert. Stedsmerkene og stiene ligger i lag uten trefflate, så treffet regnes: pinnene i skjermrom som de andre markørene (22 px), stiene som avstand til streken. Kulturminnets eget ark nås fra raden med ⓘ. Stier-fana har fått «Skjul alle / Vis alle på kartet» ved siden av øyet per sti, og valget lagres i kartet. En sti man lagrer på nytt mens den er skjult, blir synlig igjen.

---
## 2026-12-18 — v9.0.45: «Lagret» samler stier, steder, spor og stjerner

Snarveien «Stier» heter nå «Lagret» og er arkivet for alt man har lagret i kartet: ett ark med fanene Stier, Steder, Spor og Stjerner, hver med antallet. Steder-fana viser stedsmerkene med navn, høyde og retning til nærmeste stedsnavn; et trykk viser merket i kartet, og menyen gir navn eller sletter med Angre. Stjerner-fana viser de stjernemerkede kulturminnene på samme måte, og et trykk på stjerna fjerner den (også med Angre). «Spor» og «Merk» er rene handlinger — opptak og plassering — med en lenke til lista under Lagret. Stifinner heter «Rute» i dokka, så den ikke forveksles med lagrede stier.

---
## 2026-12-17 — v9.0.44: ta med stier, stedsmerker og stjerner i fila

Eksport-fana har fått «Ta med i fila», et valg per kart som gjelder alle utgangene: SVG, PNG, PDF, utskrift, den nye «Lagre .gpx» og offline-fila (også nedlastingen i «Mine kart»). Lagrede stier og stjernemerkede kulturminner er med som standard, stedsmerker og GPS-spor er av til man haker dem på, og hver sti kan velges for seg. I bildefilene tegnes stiene på nytt i print-mm — fiolett med nummer ved starten og en tegnforklaring øverst til venstre — stedsmerkene som røde dråper med navn, og stjernene beholder ringen uten puls. GPX-fila har punktene som waypoints og stiene og sporene som hvert sitt spor. Offline-fila bærer en liste over hva som er tatt med, og importen slipper inn nøyaktig det; en fil uten lista kan fortsatt ikke smugle inn stedsmerker eller spor. Vite er løftet til 8.3.7 i samme slengen: en ny rådgivning (GHSA-p4f5-76q4-ffq7, kritisk) stoppet `npm audit --omit=dev` i CI.

---

## 2026-12-17 — v9.0.43: lagrede stier

En rute fra Sti eller Runde kan nå lagres i kartet. Rute-panelet har fått en rad med like fliser under «Bruk rute» — Lagre · 3D · Spør — og følge-pillen en «Lagre»-knapp. Ett trykk lagrer med et navn laget av stedene i endene («Sandtjern → Vardåsen», «Runde fra Kolsås · 6,2 km»), og toasten tilbyr «Gi navn». Stiene står øverst i arket «Stier og spor» (det gamle Sporing-arket), som også åpnes av den nye snarveien «Stier» — uten å starte et GPS-opptak, slik «Spor» gjør. Der kan de vises/skjules, få nytt navn, lastes ned som GPX (rute med høyder) og slettes med «Angre». Et trykk på en sti følger den gjennom Stifinner, så følge-pillen, deling, 3D og «Spør Lende» virker som for en fersk rute. På kartet tegnes stiene i ISOM-løypefiolett med start og dobbel målring. Lende-chatten får stiene i konteksten (lengde, stigning, gangtid, start og mål), og stien som følges med høydeprofil. «Mine kart» viser en samlet teller med stier, stedsmerker og stjernemerkede kulturminner, der hver del åpner kartet med riktig ark; meta-storet bygges om én gang så eksisterende stedsmerker telles. Stiene lagres som geometri i `entry.stier` og følger med i en delt `.lendekart`-fil.

---

## 2026-12-17 — v9.0.42: Lende-chatten kjenner stedsmerkene dine

«Hvilke steder har jeg markert i kartet?» ga svaret «Jeg fikk ikke merket stedet»: chatten fikk aldri vite om de røde dråpe-pinnene, og vakten mot falske merke-påstander leste «har jeg markert» som en bestilling og skrev over svaret. Nå står stedsmerkene i chattens kontekst, nummerert i rekkefølgen de ble satt, med navn (om de har ett), posisjon, høyde over havet fra kartets høydemodell og nærmeste navn i kartet med avstand og retning (`stedsmerkerForChat` i `mapContext.js`). Vakten slår ikke inn på spørsmål om det som alt er merket, og systemprompten skiller stedsmerkene fra den rosa markeringen.

---

## 2026-12-12 — v9.0.41: Store norske leksikon er ute av appen

Lende brukte Store norske leksikon som reserve der Wikipedia manglet tekst om et sted, og lenket dit fra himmellegemene. Alt er fjernet: oppslaget (`snlFetcher.js`), krediteringen under teksten, lenka i himmelkortet, omtalen i «Om appen» og Preferanser, og personvern-avsnittet, som nå bare nevner Wikipedia. Der Wikipedia ikke har tekst, viser kortet ingen ingress. Cache-nøklene for stedsoppslag er byttet, så lagrede treff fra den gamle kilden ikke vises. Avsnittet om «oppdagelsesferd» og setningene om når liggende og stående passer best er også tatt ut av «Om appen». «To slags nord» er kortet ned fra femten avsnitt til fire, og den klikkbare sonefiguren er fjernet.

---

## 2026-12-12 — v9.0.40: de siste emojiene er tegnet, ryddigere dykk i liggende

Hånda i chattens «Hei!» og haken i «Lenke kopiert», «Kopiert» og «Fil klar» var en emoji og et teksttegn som operativsystemet tegner. Begge er nå SVG i appens strekstil (`HakeIkon.vue` for haken), så ingen ikoner i grensesnittet lenger kommer fra systemets emoji-font. Haken er ute av selve tekststrengene, så skjermlesere leser «Lenke kopiert» uten «hake». Den faste teksten «Dra for å se deg rundt» under svømmeturen er fjernet; den sto der hele turen og dekket bunnen. I liggende format står tempovelgeren nå samlet med dybde-boksene til venstre, kompasset er flyttet ned i høyre bunnhjørne (det hang midt på kanten, løftet for en to-linjers kontrollrad som bare finnes i stående), og dykke-radene holder seg klar av skjermens utsparinger.

---

## 2026-12-12 — v9.0.39: tegnede ikoner i 3D-kortet

Kortet som kommer opp når man trykker på en nål i 3D viste typen med en emoji (fjell, dråpe, hus, kirke, blad, tempel, kart, flagg, P, kurv). Emojier tegnes av operativsystemet og ser ulike ut på hver telefon, og de brøt med resten av appens ikoner. De tolv typene har nå hvert sitt strek-ikon i samme stil som snarveiene, samlet i `Tour3dTypeIkon.vue` sammen med dykkermasken fra v9.0.38. En ukjent type får stedsnåla. Himmelsøket og himmelkortet i nattmodus har fått tegnet sol, måne, planet, stjernebilde og stjerne (`HimmelTypeIkon.vue`) i stedet for 🌙, 🪐 og teksttegnene ✦ og ✧.

---

## 2026-12-12 — v9.0.38: «Lag turkart» viker faktisk for tastaturet

Bunnknappen i «Nytt turkart» sto fortsatt oppe med tastaturet åpent på Android. Målingen i v9.0.37 sammenliknet `innerHeight` med `visualViewport.height`, men appen ber om `interactive-widget=resizes-content`, så begge krymper likt og differansen er null. Tastaturet oppdages nå ved at høyden har falt mer enn 140 px fra den største som er sett på samme skjermbredde, mens et tekstfelt har fokus. Røyk-sjekken simulerer nå det Android faktisk gjør (begge høydene krymper) og ville vært rød på den gamle målingen. Kortet ved «Største dyp» i dykket har fått en tegnet dykkermaske med snorkel i stedet for emojien, som på Android ble vist som en person.

---

## 2026-12-12 — v9.0.37: Nytt turkart: kart-ikoner i format, slider for høydekurver, og bunnknappen viker for tastaturet

Format-knappene i «Nytt turkart» viste arkets form som et tomt omriss, som leses som en avkrysningsboks. Ikonet er nå et lite kartark i riktig form med to høydekurver i, likt for alle tre, og knappene er smale nok til å stå på én rad også inne i modalen på en telefon. Høydekurvene velges med en slider med fem steg (5, 10, 20, 25, 50 m) i stedet for fem knapper; stegene som bredden ikke tillater er tonet ned, håndtaket stopper på gulvet, og linja under sier hvilken bredde det neste steget krever. «Lag turkart»-baren skjules mens skjermtastaturet er oppe (målt på `visualViewport`), så søketreffene og skjemaet får plassen — den kommer tilbake når tastaturet lukkes.

---

## 2026-12-12 — v9.0.36: Hovedmenyen har tre valg, og «Mine kart» er bare lista

Det var utydelig at «Mine kart» også var stedet man søkte opp og lagde et nytt kart. Søkefeltet, mikrofonen, GPS-knappen og «Flere valg» er derfor tatt ut av «Mine kart», som nå bare er lista, import og sletting. Hovedmenyen har i stedet tre valg øverst: **«Nytt turkart»** (fylt, øverst) åpner skjemaet med søk, navn, forhåndsvisning, bredde, høydekurver og format; **«Kart der du står»** er merket «Snarvei», tegnet som omriss og sier «Krever GPS · bygger 8 × 8 km med en gang»; og **«Mine kart»**. Forsiden har fått en egen «Nytt turkart»-knapp over lista. I skjemaet er hjelpeteksten ved forhåndsvisningen skrevet om («Flytt og zoom utsnittet direkte i kartet»), valgknappene for høydekurver og format er høyere og gule når de er valgt, de tre formatene står på én rad og viser arkets form som et lite ikon over navnet, og kildelinja er kortet ned. Tema-valgene heter «Lys» og «Mørk».

---

## 2026-12-12 — v9.0.35: Primærfargen er logoens gule, og varslene er oransje

Den grønne primærfargen er byttet ut med gulfargen fra Lende-logoen (#ffd84a) i hele appens grensesnitt: «Nytt turkart», valgte segmenter, vippebrytere, «på»-snarveier, Stifinner- og måle-panelet, bekreft-knappene, fokusringer og lasteindikatorene. Fargen bor nå i én Tailwind-familie, `aksent-*` (`@theme` i `style.css`), i stedet for `emerald-*` spredt over femti filer. Gult er lyst i begge temaer, så alt som er FYLT med det bærer mørk tekst (`text-on-aksent`, og `.on-aksent` for hele paneler) der grønt bar hvit, og vippebryternes knott er mørk når bryteren er på. Som tekst og ikon på lyse flater brukes en mørk gulbrun (#6b4e00), fordi gult på papir måler 1,3:1. Varslene — GPS-feil, «utenfor kartet», via-punkt i Stifinner, mikrofonfeil — er flyttet fra gult til oransje, så gult bare betyr «primær/på/gjør noe»; stjernemerkene er fortsatt gule. Det som tegnes PÅ kartet er urørt: siktet og startprikken er grønne, for gult forsvinner mot et kremgult ark. Kontrast-testen måler de nye parene.

---

## 2026-12-12 — v9.0.34: Stjerna i «Mine kart» er en knapp som åpner kartet på merket

Stjerne-pilla sto foran kartnavnet og tok plass fra det — «Hammerfest, H…» på en vanlig telefon. Den står nå nede til venstre på handlingsraden, på linje med last ned, nytt navn og slett, og navnet har hele bredden. Pilla er dessuten en knapp: et trykk åpner kartet zoomet inn (omtrent 600 m over skjermens korteste side) på det stjernemerkede kulturminnet. Har kartet flere, brukes det som ble lagret først — lista i kart-recorden er i lagret rekkefølge, så valget er det samme hver gang. Er laget merket hører til slått av, slås det på; mangler det første merket i kartet (klynget bort eller ikke levert av kilden), tas det neste. Bestillingen går som en engangs-ref (`stjerneFokus` i `useStjerneminner`) og ikke som en query, fordi kartet i lista ofte ER det man står i, og en push til samme rute er en no-op. Røyk-sjekken for stjernemerkene trykker nå på knappen og måler at kartet zoomer inn med merket midt i bildet.

---

## 2026-12-12 — v9.0.33: Seks snarveier per rad på en 360 px-telefon, og ærligere ventetid

Dokkas marg mot skjermkantene er halvert (`KANT_PX` 24 → 12, altså 6 px per side). På en 360 px bred telefon er seks celler med mellomrom 332 px, nøyaktig det budsjettet den gamle margen ga, så desimalene i cellebredden avgjorde og raden endte på fem. Med 344 px budsjett får seks plass ved 100 % tekst. Cellene, mellomrommene og trykkflatene er uendret; raden er fortsatt sentrert. Bygge-overlegget i «Mine kart» sier «Tar vanligvis under 10 sekunder» i stedet for «5–30 sekunder»: et 8 km-kart er målt til 3–8 s på telefon etter at OSM og turrutene kom fra bakte fliser.

---

## 2026-12-12 — v9.0.32: Turrutene leses fra bakte fliser (steg 2 av 2)

Fotruter og skiløyper fra Kartverkets Turrutebasen leses nå fra de bakte flisene i `public/data/turruter/` (195 fliser, 5,5 MB, 54 108 km fotrute og 16 194 km skiløype, bakt månedlig) i stedet for fra WFS-en. Målt på telefon ventet hvert eneste bygg hele sekundet i `TURRUTE_BUDSJETT_MS` på et svar som ikke kom, og rutene ble derfor heller ikke med på kartet. `fetchTurruteFliser` gjenbruker sti-flisenes henting (manifest, cache-nøkkel, samme rutenett) med sin egen dekoder, og service workeren cacher flisene som N50-flisene. WFS-en spørres bare når flisene ikke kan svare for utsnittet — manifestet mangler eller en flis feilet — og da med det samme korte budsjettet som før. Utvikler-fana sier «fra bakte fliser» når det er de som svarte. Headless og MCP bruker fortsatt WFS-en.

---

## 2026-12-12 — v9.0.31: Turrutebasen kan bakes til fliser (steg 1 av 2)

Turrutebasen ble spurt direkte ved hvert kart-bygg, er målt til 8–25 s og rakk aldri fram innen budsjettet — men holdt kartet ett sekund hver gang. Dette er første steg mot å bake den som N50-stiene: `scripts/bygg-turruter.mjs` henter fotruter og skiløyper for hele fastlandet rute for rute fra samme WFS, deler et utsnitt i fire når svaret når taket (eller oppgir flere treff enn det leverte), og skriver fliser til `public/data/turruter/` i et eget format (`lib/turrutePakke.js`) som bærer merking, båtstrekk, lys, rutenavn og ansvarlig. Workflowen `bygg-turruter.yml` kjører den månedlig og for hånd, med `mal` for å måle uten å skrive. Appen leser ikke flisene ennå; det kommer i steg 2, når baken er kjørt og størrelsen målt.

---

## 2026-12-11 — v9.0.30: perf-loggen sier hvor relieffet ble regnet og hva som ventet før byggingen

Ren måling, ingen endring i oppførsel. Relieff-linjene (`[perf] relieff …` og `[mosaikk] relieff …`) får en hale som sier om båndene ble regnet i workeren eller på hovedtråden, og hvor mange millisekunder hovedtråden selv sto for — tallet foran er fortsatt tida til relieffet var på plass, og det alene kunne ikke vise om v9.0.28 virket. Kart-linja bærer app-versjonen først, så en logg kan leses uten å gjette hvilken utgave som skrev den, og to nye merker: `førBygg` (tid fra start til `buildSvg` begynte) og `kystvent` (ventinga på kyst-signalet rett før). Totalen måles ved slutten av `buildSvg`, så gapet mellom hentingene og totalen ligger FØR byggingen, ikke etter.

---

## 2026-12-11 — v9.0.29: sidezoom nullstilles når panelet lukkes, og «Tips til bruk» i Om appen

Nettleserens knipe-zoom er tillatt i appen (WCAG 1.4.4), og i et panel — Lende-chatten, et ark — er den nyttig. Men zoomen ble stående når panelet lukket seg eller en peker i chatten sendte en til kartet, og kartflata tar selv alle gester (`touch-none`): man sto i et forstørret utsnitt uten kompassnål og uten noen måte å knipe seg ut på. Sidezoomen settes nå tilbake når chatten lukkes, når et ark over kartet lukkes, og som sikkerhetsnett ved første berøring av kartflata. Nettleseren har ikke noe API for dette; `lib/sideZoom.js` endrer `initial-scale` i viewport-taggen et øyeblikk (målt i Chromium: `maximum-scale` alene gjør ingenting) og setter innholdet tilbake, så man kan zoome inn igjen i neste panel. «Om appen» har fått en ny seksjon øverst, «Tips til bruk»: åtte korte punkter om trykk og hold på kartet, kompassnåla og innstillingene man kan gjøre selv.

---

## 2026-12-11 — v9.0.28: skarpt relieff regnes i en worker

Båndene i skarpt relieff er d3-contour over hele DEM-et, og de sto på hovedtråden: målt på telefon til 1,0–1,4 s etter første bilde hver gang et 8 km-kart åpnes, og 0,5–2,1 s per naboflis — fem–seks sekunder med låst kart for fem naboer. Regnestykket går nå i en egen, langlivet worker (`lib/relieffBandKlient.js`), delt av aktiv flis og naboflisene. Bare lysheten sendes over, én byte per rute, og bufferet transfereres. Svaret forkastes om DEM-et, temaet eller relieff-stilen er byttet mens workeren regnet, og naboflisene tas fortsatt én om gangen. Uten Worker, eller om den faller fra, regnes båndene på tråden som før. Målt i Chromium med et syntetisk 820 × 820-relieff: båndene er identiske med de synkrone, og lengste stopp på hovedtråden var 12 ms mot 131 ms. Mjukt relieff er urørt.

---

## 2026-12-11 — v9.0.27: bymassens hull finner eieren sin i gitteret

`bygg.eksakt` brukte 4,4 s på en flis ved Sandvika med en klynge på 11 364 bygg. Målt fase for fase gikk opptil 80 % av tida i `rektangelUnion` til å finne hvilken ytterring hvert hull hører til: punkt-i-ring for hvert hull mot hver ytterring, og ringene i en stor klynge har titusener av punkter. Eieren leses nå av gitteret unionen alt er regnet på: sporingen noterer hvilken ring som eier vestkanten av hver celle, og fra hullets vestligste kant går vi vestover til første tomme celle. Ringen der er eieren, eller et hull lenger vest som alt har fått sin. Resultatet er byte-identisk med før på 21 syntetiske klynger (50–11 364 bygg), og regnestykket er 1,5–5 ganger raskere på de store. Punkt-i-ring står igjen som reserve.

---

## 2026-12-11 — v9.0.26: perf-linja sier hvilke kilder som ikke kom med

En flis ved Sandvika viste `turrute 10928` i perf-linja, og det leses som at Turrutebasen holdt kartet i elleve sekunder. Det gjorde den ikke: tallet er kildens egen svartid, og merket skrives også når svaret kom etter budsjettet på 1 s og ble forkastet. Linja får nå et tillegg, `ikke brukt: Turrutebasen, Sjøkart`, med kildene som traff restbudsjettet eller feilet, så tida og utfallet står side om side. Ingen endring i hvordan kartet bygges.

---

## 2026-12-11 — v9.0.25: tidsmerker i slutten av buildSvg

Perf-linja fra en kystflis ved Sandvika viste 4,9 s mellom `@navnOgSymboler` og `@ferdig` i `buildSvg`, i en del av byggeren uten egne merker — de andre flisene brukte 0,15–0,7 s der. Sju nye fasemerker deler opp strekket: `@lagSvg` (lagene skrives ut), `@etiketter`, `@dybde` (dybdepunkt og dybdekurver), `@linjeNavn` (elvenavn, veinummer, sjønavn), `@stedsnavn`, `@body` og `@css`. Ingen endring i kartet; merkene kommer av seg selv i `[perf] kart`-linja.

---

## 2026-12-11 — v9.0.24: Gamle utvidelser følger ikke med et nytt kart, og A-knapp i 3D

Et nytt 8 × 8 km-kart over Sandvika åpnet som et ark på 32 × 32 km med et hakk i kanten. Utvidelses-flisene fra tidligere Sandvika-kart ble liggende i lagringen etter at kartene var slettet — de vises ikke i «Mine kart» — og et søketreff gir samme senter hver gang, så det nye kartet havnet på samme gitter og fikk hele det gamle arket tegnet rundt seg. Fliser som ikke lenger hører til noe kart (`foreldreloseFliser` i `tileCache.js`) slettes nå når et kart slettes og før et nytt bygges. Har du fortsatt det gamle kartet, hører flisene til det og blir stående. I tillegg har nålekortet og Info-panelet i 3D fått A-knappen for tekststørrelse, som i de andre panelene.

---

## 2026-12-11 — v9.0.23: Mjukt relieff som WebP i 15 m

Bitmapen bak mjukt relieff var en PNG i DEM-ets fulle 10 m-oppløsning, rundt 900 KB base64 for et 8 km-ark og like mye for hver naboflis. Den kodes nå som WebP i 15 m per piksel (`relieffBitmapStorrelse` i `hillshade.js`), målt til omtrent en firedel av størrelsen på et syntetisk ark. Relieffet ligger i alfakanalen, som lerretets WebP koder tapsfritt, så gråtonene er de samme — det er bare oppløsningen som er senket. JPEG XL ble undersøkt og lagt bort: Chromium viser formatet, men `canvas.toDataURL` kan ikke lage det. En nettleser uten WebP-koding faller tilbake til PNG av seg selv.

---

## 2026-12-11 — v9.0.22: «Ujevn kant»-tilbudet husker at du har sagt nei

Etter v9.0.21 var hull-varselet borte på Sandvika-arket, men det svarte banneret «Arket har ujevn kant … Gjør arket firkantet · +1 flis» tok plassen, og det kom tilbake ved hver åpning. Avvisningen levde bare i komponenten, og ble dessuten nullstilt hver gang antallet ble regnet på nytt. Et ark bygd bit for bit har ujevn kant med vilje, så krysset huskes nå i `localStorage` per SETT av manglende ruter (`firkantNokkel` fra `useMapExtend`, uavhengig av hvilken flis som er aktiv). Endrer arket form — en ny flis, en slettet flis — er det et nytt tilbud. De 20 siste avvisningene beholdes.

---

## 2026-12-11 — v9.0.21: Hull-varselet, skarpt relieff og store bygningsklynger

Tre ting fra samme felttest i Sandvika. **Hull-varselet:** «Kartet har et hull etter en avbrutt utvidelse» kom ved hver åpning på et ark der ingenting var avbrutt. `findGridGaps` kalte en tom rute et hull så snart den hadde fliser på begge sider langs ÉN akse, og et ark bygd bit for bit får lett et hakk i ytterkanten med fliser nord og sør. Et hull er nå en rute med fliser på alle fire sider; avbrutte utvidelser fanges fortsatt av bokføringen, og kant-hakk hører til «Gjør arket firkantet». **Skarpt relieff:** målt på telefonen brukte tone-båndene 3,0–4,5 s på det aktive kartet og 0,9–4,8 s per naboflis, mot 0,2–0,3 s for mjukt — tida lå i båndene, ikke i skyggen. Båndene ble sporet på fullt rutenett (10 m) og forenklet til 20 m etterpå; nå slås rutene sammen til omtrent forenklings-toleransen før d3-contour. På syntetisk 8 km-terreng går det fra 1 158 til 391 ms og stien fra 1 686 til 1 482 KB på en rask maskin; hvordan det ser ut på et ekte kart er ikke sett ennå. Naboflisene bruker samme funksjon. **Store bygningsklynger:** en kantflis brukte 12 s på bygningsmassen fordi en klynge på 11 364 bygg falt til raster-reserven (d3-contour). Reserven er fjernet: over celletaket festes rektangel-kantene til et jevnt gitter som akkurat får plass (0,5–noen få meter), og unionen regnes med samme sporing som ellers. 11 364 bygg tar 142 ms og 30 000 tar 630 ms på en rask maskin, med areal innen 2 % av `polygon-clipping` i testen. `bygg.raster` og `bygg.rasterKlynger` er borte fra perf-linja.

---

## 2026-12-11 — v9.0.20: Kartet vises før relieffet bygges

Målingen fra v9.0.19 ga et entydig svar: av 3,2 s `pass` på Sandvika-kartet lå 3,1 s i `tick`, altså i ventinga rett etter at arket er satt inn. Det som kjørte der var relieffet. Watchen på DEM-et og lastingen kalte begge `applyHillshade`, og de skarpe tone-båndene (d3-contour over hele DEM-et) ble bygget på hovedtråden FØR nettleseren fikk male første bilde — samme tall som `[mosaikk] relieff`-linjene viser per naboflis (1,3–3,7 s). Et kart med relieffet av åpnet på 0,1–0,2 s, som var gåten i forrige logg. Relieffet bygges nå etter at arket er malt og navnene er på plass (to runder av `etterMaling`, samme grep som tema-byttet fikk i v7.8.7), og et nytt kall avbryter et som venter. Kartet kommer dermed opp uten relieff og får det noen sekunder senere; arbeidet er det samme og står fortsatt på hovedtråden, så kartet kan hakke mens det pågår. Tida skrives som egen linje, `[perf] relieff … etter første bilde`. Tema-bytte, relieff-skyven og stil-valget kaller `applyHillshade` direkte som før. Ikke målt på telefon ennå.

---

## 2026-12-11 — v9.0.19: Måling av hva «pass» bruker tida på når kartet åpnes

Etter v9.0.15–18 er bygget av Sandvika nede i 7–8 s, og den største ventinga som står igjen er tida fra arket er satt inn til første bilde: `pass` i `[perf] åpne`-linja er 3,1–5,4 s på det ferdige kartet, mot 0,1–0,2 s på et annet kart med nesten like mange noder. `pass` dekker femten steg og tre ventinger, og loggen sa ikke hvilket som tok tida. Denne utgaven endrer ingenting i kartet; den deler `pass` opp. Hvert steg som tar 20 ms eller mer skrives etter tallet: `tick`, `lag`, `tema`, `strek`, `tekst`, `merkerLes`, `merker`, `sporLes`, `spor`, `opprett`, `maal`, `relieffStart` og `navnesprak`. `tick`, `merkerLes` og `sporLes` er ventinger, og en venting slipper nettleseren til — tid der kan være maling av arket og ikke selve lesingen. `relieff` er relieffets egen tid fra start til det står i arket; den løper etter at `pass` er lest av og er ikke med i summen.

---

## 2026-12-11 — v9.0.18: Topp-søket leser ikke lenger hele vinduet per celle

Etter v9.0.17 var topp-søket (`summits`) 1,7–1,9 s av Sandvika-bygget, og én kantflis ved kysten brukte 28,8 s av 54,6 s bare der. `detectSummits` gikk gjennom et vindu på 51 × 51 celler for hver celle og brøt bare av når en nabo var HØYERE — så en flat havflate, der alle naboer er like, leste alle 2 601 cellene hver gang. Vinduets maks og min regnes nå separabelt (rad, så kolonne) med en glidende kø, altså i tid som følger antall celler og ikke vindusstørrelsen. Reglene er de samme: en celle er en topp når ingen i vinduet er høyere og fallet mot vinduets laveste er minst 15 m. Sammenlignet med den gamle koden på syntetisk terreng (med og uten hav og hull i dataene) er toppene identiske, og et 8 km-rutenett går fra 420–1 160 ms til 36–55 ms på en rask maskin. Tallene fra telefonen kommer med neste logg.

---

## 2026-12-11 — v9.0.17: Sjø-fasen og bygningsmassen går fra sekunder til millisekunder

Målingen fra v9.0.16 (Sandvika, 8 km, 35 789 bygg) pekte ut to syndere på 5,8 s hver. Den første var spørsmålet «er denne DEM-sjøflata egentlig en innsjø?»: hvert sjøpolygon ble klippet mot alle ferskvannsflatene i kartet med `polygon-clipping`, også når svaret åpenbart var nei. Nå summeres først arealet av ferskvannsflatene som overlapper sjøpolygonets boks; er det under halve sjøflata, kan svaret ikke bli ja, og klippingen hoppes over — resultatet er det samme, og bare flatene i nærheten klippes når den trengs. Den andre var bygningsmassen (ISOM 522): 521 små klynger gikk gjennom `polygon-clipping` (2,6 s) og 23 store gjennom rasteret fra v9.0.15 (2,5 s). Rektanglene er akse-justerte, så unionen regnes nå eksakt på et komprimert koordinatgitter (`rektangelUnion`): hver unike x og y er en gitterlinje, cellene fylles og omrisset spores. Målt mot `polygon-clipping` på syntetiske klynger er arealet, antall flater og antall hull identisk, og tida er 7–9 ganger kortere (521 klynger à 40 bygg: 478 → 52 ms; 20 klynger à 600 bygg: 571 → 80 ms på en rask maskin). Kantene står dermed nøyaktig der de sto før v9.0.15; rasteret er bare reserven for klynger over 16 millioner gitterceller. Perf-linja har `bygg.eksakt` og `bygg.eksaktKlynger` i stedet for `bygg.smaa`. Tallene fra telefonen kommer først med neste logg.

---

## 2026-12-11 — v9.0.16: Finere måling av bygningsmassen og sjø-fasen

Første logg etter v9.0.15 (Sandvika, 8 km) viste at Turrutebasen-budsjettet virket — 25,7 s ble 17,4 s — men at bygningsmassen fortsatt tok 4,7 s, og at 3,9 s lå umålt mellom DEM- og sjø-fasen. Denne utgaven endrer ingenting i kartet; den deler de to opp i perf-linja. `classifyBuildings` rapporterer `bygg.antall`, `bygg.klynging`, `bygg.smaa` (polygon-clipping, med `bygg.smaaKlynger`), `bygg.raster` (med `bygg.rasterKlynger`) og `bygg.storsteKlynge`, og sjø-fasen får `demSjo`, `grunnBand`, `ferskvannMotSjo` og `sjoUnion`. Neste logg fra en telefon sier dermed hvilken av dem som må fikses, i stedet for at vi gjetter en gang til.

---

## 2026-12-11 — v9.0.15: Ferdig kart kommer raskere i tettbygd strøk

Målt på et 8 km-kart over Sandvika: det ferdige kartet brukte 25,7 s, og to ting sto for det meste. Bygningsmassen (ISOM 522) slo sammen alle rektanglene i en klynge i ETT `polygon-clipping`-kall, og tida vokser overlineært — 10 000 bygg i én klynge er 2 s, 30 000 er 16 s på en rask maskin. Klynger over 300 bygg rasteriseres nå til 2 m-ruter og omrisset spores med d3-contour (`rasterUnion` i `buildingMass.js`): 25–160 ganger raskere, areal innen 0,1 %, og usynlig etter 3 m-forenklingen som alt står der. Kaster `polygon-clipping` på en liten klynge, går den også til rasteret i stedet for at byggene blir stående enkeltvis. Turrutebasen svarte etter 8–25 s i fem av sju bygg og brukte derfor opp hele restbudsjettet på 5 s uten å rekke fram; den og skiløypene har nå sitt eget budsjett på 1 s (`TURRUTE_BUDSJETT_MS`). Prisen er at merkede ruter fra Turrutebasen mangler når tjenesten er treg — Utvikler-fana sier da «svarte ikke innen restbudsjettet». Perf-linja viser nå alle tidene fra `buildSvg`, med løpende fasemerker (`@klassifisert`, `@dem`, `@sjo`, `@kropp`, `@navnOgSymboler`, `@ferdig`), så de åtte sekundene som ikke var målt kan finnes i neste logg.

---

## 2026-12-11 — v9.0.14: Første bilde venter ikke på tetthets-sonderingen

Et nytt standardkart (over 4 km) begynte med en liten Overpass-spørring som måler datamengden i området, og ingenting annet startet før den hadde svart eller gått ut på tid etter 8 sekunder — verken høydedata, N50-flisene eller OSM-flisene. I terreng-først-flytene («Nytt turkart», søk, pin, «Bygg om») går sonderingen nå parallelt med hentingene. Beslutningen tas når høydedataene er inne: har sonderingen svart innen 1,5 s fra start og bredden må kappes, startes bygget på nytt med svaret i hånda; kommer svaret senere, justerer det bare detaljnivået og bredden står. Utvikler-fanens perf-logg har fått en egen linje for når terreng-previewen var klar. Pickeren og kant-utvidelsen er uendret.

---

## 2026-12-10 — v9.0.13: Sjøen tegnes også når høydedata mangler

Drammensfjorden ble tegnet som land på et ferskt kart. Årsaken var at høydedata-hentingen fra Kartverket feilet («DEM: synthetic»), og sjøen ble utelukkende avledet av høydemodellens havflate — uten ekte DEM sa kyst-gaten «innland», så verken sjø eller sjøkart ble hentet. Nå finnes en reserve: mangler brukbart DEM, bygges sjøflata fra OSM-kystlinja (`lib/kystlinjeSjo.js`), med øyer som hull, og kyst-gaten lar havmasken avgjøre alene når proben er syntetisk. Det gir også Sjøkart-dybder og et nytt forsøk på høydedata i finere oppløsning. Kart med ekte høydedata er uendret.

---

## 2026-12-10 — v9.0.12: Tydelig trykk på «Nytt turkart»

«Nytt turkart» i hovedmenyen viser nå tydelig at den er trykket: knappen synker, mørkner og får en innfelt skygge mens fingeren er nede. Mens posisjonen hentes holdes flata nede, et lysbånd glir over den, posisjonsikonet pulserer og plusstegnet blir en spinner — teksten dimmes ikke lenger. Tastaturfokus har fått en synlig ring, og redusert bevegelse slår av animasjonene.

---

## 2026-12-06 — v9.0.11: Dybde og Igjen i bunnlinja under svømmeturen

Under svømmeturen står «Dybde» og «Igjen» nå i bunnlinja, til høyre for play/pause, så snart skjermen er minst 32rem bred — altså på enhver telefon i liggende format. Boksene har fast, smal bredde som rommer en femsifret turlengde («25 770 m»), så tallet aldri dytter tempovelgeren. På smale skjermer står de som før på egen linje over kontrollene.

---

## 2026-12-06 — v9.0.10: Kompasset nede igjen, dokka uten ramme

Kompassnåla er tilbake nede til høyre, på linje med målestokken, og skjules igjen når snarvei-dokka åpnes eller et ark slås opp — slik den virket før v9.0.2. Dokka har ikke lenger ramme, bule eller margen rundt knappene: håndtaket er en strek med glorie rett over snarveiene, og knappene står helt ut. Innsjøenes «Dybde»-knapper skjules når de havner under dokka, topprada, hamburgeren, målestokken eller kompasset; de er de eneste knappene som ligger på kartet, og krommet er halvgjennomsiktig. Hamburgeren legger seg under et ark som er dratt opp i full høyde, i stedet for å stå oppå det.

---

## 2026-12-05 — v9.0.9: Dokkas håndtak får egen flate

Håndtaket øverst i snarvei-dokka var fortsatt vanskelig å se, også med den inverterte streken fra v9.0.8. Bula er nå fylt med den samme skiva som snarvei-knappene, og håndtak-streken står i blekk på den — en brikke som leses likt uansett om kartet under er vann, skog eller tette høydekurver. Ramma rundt dokka går tilbake til en fast strek i arkets motsatte valør med glorie (v9.0.7), og kontrast-testen for den er tilbake.

---

## 2026-12-05 — v9.0.8: Dokkas ramme skifter med kartet under

Ramma og håndtaket i dokka hadde én fast farge per kart-valør. Nå er streken et vindu som viser kartet bak invertert, i gråtoner og med hard kontrast (`backdrop-filter`), med 88 % dekkevne: mørk over lyst vann og åpen mark, lys over mørk skog og tykke kurver. Formen er en CSS-maske av den samme banen som før. `mix-blend-mode: difference` ble prøvd først og målt ubrukelig — dokkas `z-index` isolerer blandingen, og streken ble hvit. En svak mørk glorie ligger under for den ene tonen filteret ikke skiller (mellomgrå). Sett i Chromium på lyst kart; ikke prøvd på telefon.

---

## 2026-12-05 — v9.0.7: Dokkas ramme og håndtak står i kontrast til kartet

Ramma rundt snarveiene og håndtaket i bula var blekk på 30 % og forsvant mot skog, kurver og relieff — håndtaket var vanskelig å finne. De tegnes nå i arkets motsatte valør (mørk strek på lyst kart, lys på mørkt) med en glorie i arkets egen valør bak, samme grep som linjalen. Håndtaket er 4 px og har samme glorie. Alt er ren CSS: to variabler på pilla og en klasse som følger arkets valør; en test leser fargene fra stilarket og måler dem mot hver kart-bunn.

---

## 2026-12-05 — v9.0.6: Wikipedia først, og SNL bare med fri lisens

Leksikon-oppslagene i infopanelet og i 3D-kortets «Om stedet» spør nå Wikipedia først. Store norske leksikon brukes bare der Wikipedia ikke har tekst, og bare for artikler med fri lisens (CC BY-SA 3.0): en artikkel med begrenset eller ukjent lisens er ikke lenger et treff i det hele tatt — verken tekst eller lenke. Under gjengitt SNL-tekst står «Tekst: Store norske leksikon, CC BY-SA 3.0» ved siden av lenken til artikkelen; forfatternavn vises ikke. SNL-bildet følger ikke lenger med i dataene, siden bilder har egen lisens og aldri ble vist. Cache-nøklene er byttet, så gamle oppslag hentes på nytt. Feltverdiene (`fri`/`begrenset`) er ikke målt mot SNLs API herfra.

---

## 2026-12-05 — v9.0.5: «Om stedet» viser tekst også når leksikonet bare gir en lenke

Store norske leksikon lar bare artikler med fri lisens gjengis, og for de andre kom «Om stedet» i 3D-kortet opp med en lenke og ingen tekst. Nå hentes Wikipedia-ingressen i de tilfellene, med lenke til begge kildene; finnes det ingen tekst å vise, sier kortet at artikkelen må leses hos kilden. Samme retting gjelder sted-kortet i infopanelet i kartet, der et leksikon-treff uten tekst før kunne ta bort Wikipedia-ingressen.

---
## 2026-12-05 — v9.0.4: «Om stedet» i 3D-kortet, og rundtur i hele bassenget under vann

Kortet som kommer opp når en knappenål setter en severdighet i fokus i 3D, har fått en sammenlagt «Om stedet»-rad når Store norske leksikon eller Wikipedia har et oppslag om stedet — samme oppslag som infopanelet i kartet bruker. Raden er lukket til du åpner den, og viser da ingressen og lenke til kilden. Åpner du den ved et stopp underveis i en tur, venter turen mens du leser. Under vann er svømmeturen blitt en rundtur: i en stor innsjø går den fra det dypeste punktet ut til bassengets ytterkanter i hver himmelretning og hjem igjen, gjennom vannet og rundt øyer — også når bare en del av innsjøen ligger i kartutsnittet, da går runden i den delen som er med. Mindre innsjøer svømmes langs den dype renna eller til berget og samme vei tilbake. Alle turene ender nå der de begynte, med et stopp ved største dyp før oppstigningen; krysset på kortet tar deg opp med en gang.

---
## 2026-12-05 — v9.0.3: Kirker er en egen kategori i 3D

Kartet gir hvert navngitt småbygg samme navne-etikett, så i 3D-visningen sto kirker oppført som hytter — med hus-ikon og «Hytte» i kortet, og talt med blant hyttene i nåle-oversikten. Nå er kirker en egen kategori: «Kirker» er et eget valg i oversikten over knappenåler, nåla har sin egen farge, og kortet sier «Kirke». Et bygg regnes som kirke når det står ved kartets kirkesymbol, eller når navnet slutter på kirke, kyrkje eller kapell. Det gjelder også kart som alt er lagret, og kirker i naboflisene.

---
## 2026-12-05 — v9.0.2: Ruteplanleggeren ut, «Nytt turkart» først, ryddigere topprad

Ruteplanleggeren er fjernet fra appen: siden «/rute», «Mine ruter» og alt som hørte til. Stifinner og Runde på selve kartet står som før, og gamle lenker til ruteplanleggeren lander på forsiden. «Nytt turkart» står nå øverst i hovedmenyen som en tydelig grønn knapp, med «Mine kart» rett under, og «Om appen» er skrevet om til å handle om turkartet. Kartnavnet er flyttet fra topprada til øverst i søkepanelet, med blyanten for å gi nytt navn ved siden av; plassen det ga fra seg har kompassnåla fått, til venstre for søket, så bunnen av kartet bare har linjalen igjen. Søkefeltet har mistet lupe-ikonet og flukter med navnet over. Knappene i topprada og snarveiene i dokka følger nå appens lyse eller mørke tema, ikke kartets — linjalen følger fortsatt kartet. Stjernemerkede kulturminner er lette å finne igjen når du åpner et lagret kart: ringen har fått en fylt gul flate, en tydeligere puls og en minstestørrelse på skjermen, så den ikke krymper bort når hele arket er i bildet. I verktøypanelene (Stifinner, Runde, måling, følger rute, nærhetsvarsel) står krysset nå i hjørnet uten å ta en egen kolonne, så ruter og knapper har lik marg på begge sider. I 3D-turen er «Gått» og «Igjen» slått sammen til ett venstrestilt felt, «Tur 1,7/3,4 km», med tid igjen ved siden av — og høyden har fått plass til fire siffer.

---
## 2026-12-05 — v9.0.1: Infopanelet ryddet — like fliser, bare stedsmerket, uten minikart

Lista bak «+ N valg» i infopanelet hadde tre former: brede rader for Lende-funksjonene, fliser for «Nærmeste herfra» og en ny radliste for annoteringer — og med større tekst ble radene full bredde. Nå er hvert valg en like stor flis med ikon over en kort etikett, tre i bredden ved vanlig tekst og to når teksten er større. Annoteringene knaus, stein, brønn og bro er fjernet fra appen; igjen står stedsmerket, som er en flis blant de andre. «Merk»-arket heter nå Stedsmerker og har én knapp for å plassere og en liste over dem som er satt. Eldre annoteringer av de fire fjernede typene vises ikke lenger, og de forsvinner fra kartet neste gang du setter eller sletter et stedsmerke på det. Minikartet i infopanelet er også fjernet, med bryteren og krysshåret som hørte til; opplysningene som sto under det — målestokk, høydekurver og kildene — står nå i «Kartdata»-rada sammen med kartstørrelsen.

---
## 2026-12-05 — v9.0.0: Kartet først — dokka i bunnen, ren kartflate og ett materiale

Hele kartgrensesnittet er gått gjennom med ett spørsmål: hva står mellom deg og kartet? Snarveiene har flyttet fra toppen til en dokk i bunnen, der tommelen er og der arkene de åpner allerede kommer opp; skuffa virker som før, men åpnes oppover. Ett trykk på tomt kart rydder bort alle knappene og gir kartet hele skjermen, og ett trykk til henter dem tilbake. Det som står igjen på arket er ett materiale i stedet for fire: menyknappen, kartnavnet, søket, kompasset og zoom-søyla er samme lyse skive som følger kartets valør, og linjalen har mistet den svarte boksen og står rett på arket. Posisjons-knappen svarer nå på «hvor er jeg?» — første trykk slår på og sentrerer, neste trykk sentrerer igjen hvis du har panorert bort, og først når merket står midt i bildet slår trykket av — og GPS-merket er større, mettet blått, pulserer tre ganger når du ber om det og får en liten nese i gangretningen når du er i fart. Stedsnavn og høydetall slutter å vokse når man zoomer dypt inn, slik strekene gjorde i forrige versjon, så et navn ikke lenger dekker det det navngir. Stifinner legger hele ruta i den frie flata under rute-panelet når forslagene kommer, og «3D»-merkene som lå oppå start og mål er borte (knappen står i panelet). Måle-arket er lavere og har fått knapper man treffer, kompass-feilen er en beskjed som går bort i stedet for en rød tekst som blir stående, og lende-pilene er tegnet med en lettere strek. Knappene i topprada er 44 px.

---
## 2026-12-05 — v8.0.35: Strekene slutter å vokse når man zoomer dypt inn

Strekbreddene er satt i bakke-meter, så en sti var like mange meter bred uansett zoom — og ved 50 m på linjalen var den 10 piksler på skjermen. Der stiene ligger tett, spiste strekene nettopp den plassen man zoomet inn for å få. Fra omtrent 400 m synlig bredde på en telefon vokser strekene nå bare med en fjerdedel av zoomen; lenger ute er kartet uendret. Stiplingen følger bredden, og det gjelder alle kart som alt er bygget. Eksport og 3D bruker fortsatt strek-valget ditt uavhengig av zoom, og detaljkartet i infopanelet følger nå samme strek som kartet bak.

---
## 2026-12-05 — v8.0.34: Detaljkartet i infopanelet tynner navnene

Det lille kartet i infopanelet viste alle navn i utsnittet, uansett om de lå oppå hverandre, og skriften vokste med hvert knip til den dekket bildet. Nå holder teksten samme størrelse på skjermen uansett zoom, og navnene tynnes med samme regel som hovedkartet: de viktigste først, og ingen to oppå hverandre. Flere navn kommer fram etter hvert som man zoomer inn. Dybde- og høydetall viker bare når de faktisk kolliderer med noe — de er det detaljkartet finnes for.

---
## 2026-12-05 — v8.0.33: Alle valgene i infopanelet samlet øverst

Infopanelet hadde valg to steder: «Spør Lende», UT.no og Google Maps øverst, og resten — del kart, naviger hit, runde, måling, nærhetsvarsel, nærmeste parkering/toalett/holdeplass og annoteringene — helt nederst, under all info. Nå står en knapp «+ N valg» bak de to–tre første, og den folder resten ut rett under raden. Tallet er antallet valg som faktisk kan trykkes der og da. Lista er lukket hver gang panelet åpnes.

---
## 2026-11-20 — v8.0.32: Roligere ned- og oppstigning i dykket

Nedstigningen tar dobbelt så lang tid — rundt tre sekunder for de 280 metrene i Tyrifjorden i stedet for halvannet — så man rekker å se dybdetallet stige. Oppstigningen når svømmeturen avsluttes har fått dobbel tid på samme måte. Begge starter rolig, går fortest midtveis og bremser mykt inn.

---
## 2026-11-20 — v8.0.31: Kompasset under dykket

Himmelkompasset fra nattmodus står nå også nede til høyre under dykket — under vann er himmelretningene like borte som om natta. Under svømmeturen løftes det over turkontrollene. Et trykk vender blikket mot nord også under vann, der det før ikke rørte kameraet; under svømmeturen virker trykket som et drag mot nord, som glir tilbake mens turen går og blir stående på pause.

---
## 2026-11-20 — v8.0.30: Relieff-stilen hopper ikke lenger tilbake til «Skarp»

Relieff-stilen (skarp/mjuk) er nå én innstilling for alle kart, som styrken. Den var lagret per kart, og hoppet tilbake til «Skarp» hver gang appen byttet kart under brukeren — «Gjør dette til hovedkart» på en naboflis og «Bygg på nytt» gir begge et nytt kart, og tema og lag ble tatt med over, men ikke relieff-stilen. Valget står bare i Kartstil-fana; Format-fanas egen kopi er fjernet, så det ikke lenger finnes to like knapperader som gjør hver sin ting. Naboflisene følger nå også stilen — før var de alltid skarpe, og skjøten mot en mjuk aktiv flis var synlig.

---
## 2026-11-20 — v8.0.29: Tempo på svømmeturen, og innsjø-3D følger klokka

Svømmeturen har nå tempo 0,25×, 0,5×, 1× og 1,5× ved siden av play/pause, og dybde og meter igjen står i infobokser — samme form og plass som turkontrollene over vann. 3D åpnet fra en innsjø med dybdekart følger nå klokka som vanlig 3D: om natta er himmelen mørk med stjerner, men blikket blir på innsjøen, og Dykk, kurver og stier står. Værvarsel og nordlys er borte så lenge man er i innsjø-modus; når dykket avsluttes over flata, blir 3D vanlig igjen — værraden erstatter NVE-raden, og om natta åpnes stjernekikkeren uten at blikket rykkes opp.

---
## 2026-11-20 — v8.0.28: Dybde-knappen i alle kartstiler

Innsjøer med bakte dybdekurver får Dybde-knappen i kartet uansett kartstil, ikke bare i Padling — så dykket og svømmeturen er en tur unna fra det kartet man faktisk ser på. 3D bruker kartet slik det står, og ingen inngang bytter lenger kartstil: innsjølista i «Om appen» bygger kartet i brukerens egen stil i stedet for å tvinge fram Padling. Maksdyp-etikettene under navnene er fortsatt Padling. «Om appen» beskriver nå også dykket og svømmeturen.

---

## 2026-11-20 — v8.0.27: Svømmeturen starter av seg selv, med pause, dybde og distanse igjen

Svømmeturen langs bunnen starter nå av seg selv halvannet sekund etter at dykket har nådd bunnen. Knappen «Stopp her» er erstattet av «Pause»/«Fortsett». På pause står kameraet stille, men du kan fortsatt dra blikket rundt. Under turen viser dybdepillen innsjøens dybde der svømmeren er (`dybdeVed`, interpolert i dybdegitteret) og hvor mange meter av svømmingen som gjenstår, målt langs banen (`svommingIgjen`). Med redusert bevegelse er turen et kutt til sluttposen, og da starter den fortsatt bare på knappen. En pose som avbryter turen gir nå kamerakontrollen tilbake.

---

## 2026-11-20 — v8.0.26: Se deg rundt under dykketuren, svøm langs renna og avslutt i fugleperspektiv

Under dykketuren kan du nå dra for å se deg rundt mens kameraet svømmer, eller bruke piltastene. Blikket glir tilbake til retningen turen ser i to sekunder etter at du slipper. Har innsjøen en lang, dyp renne, svømmer turen langs den i stedet for inn mot land, og knappen heter da «Svøm langs renna». Renna er den dypeste vannveien fra dykkepunktet til det fjerneste punktet som fortsatt er minst halve maksdybden, og den teller bare når den er lang og smal (`dypRenne`). En rund gryte gir fortsatt turen mot den bratteste veggen. Uansett vei stiger turen opp til slutt, går gjennom flata og ender i fugleperspektiv med blikket tilbake på dykke-ringen over det dypeste punktet (`fuglePose`). Der står kameraet høyt nok over terrenget, og det kan dreies rundt ringen etterpå.

---

## 2026-11-20 — v8.0.25: Relieff på innsjøbunnen, lysere dykk og dykketur til berget

Bunnen under vann var en jevn blå gradient. Den ble farget etter dybde alene, og terrenget i 3D har ingen lyssetting, så en skråning og en flate på samme dybde fikk samme farge. Nå skyggelegges bunnen også etter helning, med lys fra nordvest i 45° som relieffet på kartet (`bunnRelieff`), så rygger, renner og stup synes. Dykket er lysere: mørket har tak på 0,3 i stedet for 0,55, disen er lysere blå og rekker lenger, og flata sett nedenfra er tynnere, så fjellet over vannet skimtes gjennom den. På bunnen kommer knappen «Svøm til berget». Den snur kameraet mot den bratteste veggen i innsjøen, glir langs bunnen dit noen meter over bunnen, og stiger til slutt opp langs berget til like under flata med blikket opp. Veggen er strandcella med mest fall under og mest fjell over seg innen 400 m, og som kan nås i rett linje uten å krysse land (`bratteVegg`). «Stopp her» avbryter turen og lar deg se deg rundt der du er. Med redusert bevegelse er turen et kutt til sluttposen.

---

## 2026-11-20 — v8.0.24: NVE-målinger i stedet for værvarsel i innsjø-visningen

Innsjø-visningen i 3D viser ikke lenger værvarsel og værhimmel. Har innsjøen en NVE-målestasjon i vannet eller i en elv innen 2 km fra strandlinja, står stasjonens navn i stedet, sammen med siste vanntemperatur, vannføring og lufttemperatur. Vannstand vises når stasjonen ikke måler vannføring. Bare det stasjonen faktisk måler vises. Måler den ikke lufttemperatur, brukes METs varsel for nå, merket «Luft (MET)». En stasjon i selve vannet går foran en elvestasjon like ved. Ellers vinner den nærmeste, med et lite fortrinn for stasjoner som måler vanntemperatur og vannføring (`lib/innsjoStasjon.js`, ren og testet). Finnes det ingen stasjon, står det ingen rad. Stasjonsnavnet lenker til Sildre.

---

## 2026-11-20 — v8.0.23: Hornindalsvatnet blant eksemplene i Om appen

Hornindalsvatnet, Nord-Europas dypeste innsjø med 514 m, står nå blant eksempellenkene i «Innsjøer med dybde», rett etter Tyrifjorden. Et trykk bygger demo-utsnittet i Padling, som de andre eksemplene. Der kan man dykke ned i innsjøen i 3D.

---

## 2026-11-20 — v8.0.22: Dykk ned i innsjøen i 3D

De blå knappenålene i innsjø-volumet er byttet ut med et dykk. En pulserende ring over det dypeste punktet, eller knappen «Dykk» i bunnraden, tar kameraet gjennom vannflata og ned til bunnen. Der ser man opp mot flata, og man kan se seg rundt ved å dra. Det blir mørkere jo dypere man er. Mørket øker raskt de første metrene og flater ut ved 150 m, så Tyrifjorden på 288 m blir mørkeblå og ikke svart. Disen tykner med dybden, men flata over skal alltid kunne skimtes, for den viser hvor opp er. Under vann er himmel, skyer, regn og lyn skjult. Flata sett nedenfra er lyseblå, det kommer bobler på vei ned og opp, og det blinker kort når man bryter gjennom vannflata. Under vann står bare «Til overflaten» og dybden i meter igjen på skjermen. Escape tar deg også opp. Med redusert bevegelse er dykket et rent kutt uten bobler. Kameraet følger den senkede bunnen og ikke det ekte terrenget, ellers ville gulvet ha løftet det rett opp gjennom flata. Banen spilles av den frie riggen (`freeRig.spillSekvens`), og disen eies av `sceneCore.setUnderVann`. Regnestykkene står i `lib/tour3d/innsjoDykk.js` (ren, testet).

---

## 2026-11-20 — v8.0.21: Innsjø-plakaten flyttet ned i 3D, stjernekikkeren skjult

I innsjø-visningen i 3D står plakaten med navn, maksdyp og forsterkning nå i den nederste raden ved siden av «Oversikt», der hintene ellers står, i stedet for å sveve midt i bildet. Stjernekikker-knappen, som dukker opp når man ser opp i himmelen, vises ikke i innsjø-visningen: der har man åpnet 3D for å se på vannet, og en plakat midt i bildet var bare støy.

---

## 2026-11-20 — v8.0.20: Innsjøer med dybde i Om appen

«Om appen» har fått seksjonen «Innsjøer med dybde». Den forklarer maksdypet i Padling og innsjø-volumet i 3D, og har en søkbar liste over de 518 innsjøene med dybdekurver, med eksempellenker til Bogstadvannet, Tyrifjorden, Gjende, Vansjø og Setten. Fjorda har ingen dybdekurver hos NVE og er derfor ikke med. Et trykk i lista bygger et kart i Padling gjennom «Mine kart» (`useAppMenu.byggKartHer` → AppMenu → `byggFra`), så fremdrift og avbryt er de samme som ellers. Kartstilen settes med den eksisterende engangsnøkkelen `mapview-init-prefs`. En innsjø som får plass i et 8 × 8 km-kart får et kart som dekker hele vannet, i minste hele kilometer. De 82 større får et demo-utsnitt: kandidatpunkter langs de dypeste kurvene prøves, og vinduet med vannandel nærmest halvparten vinner, med et lite fortrinn for dypere vann (`kartUtsnitt`). Et fast stykke fra stranda ble målt først og forkastet: det ga 2 % vann på smale innsjøer og 74 % på Tyrifjorden. Smale innsjøer får et mindre kart når 8 km gir under 20 % vann. Søkelista bakes som `public/data/innsjo-dybde/indeks.json` sammen med kurvene. Navnet er Innsjødatabasens eget, og navnet fra dybdemålingen er et søkbart alias, så Tyrifjorden også finnes som «Holsfjorden».

---

## 2026-11-20 — v8.0.19: Innsjøen som volum i 3D (Padling)

I kartstilen Padling får hver innsjø med dybdekart en «Dybde»-knapp under navnet. Knappen åpner 3D med innsjøen som et volum: bunnen er senket inn i terrenget, så strand og bunn er samme flate over og under vann. Vannflata er gjennomsiktig, strandlinja er tegnet i den, dybdekurvene ligger på bunnen, og bunnen blir mørkere mot det dypeste. Dybdekurvene er bakt fra NVE Innsjødatabasen (lag «DybdeKurve» og «Innsjo_ved_dybdemaling») til én fil per innsjø i `public/data/innsjo-dybde/`: 518 innsjøer, 16 MB, med Tyrifjorden på 204 kB (71 kB komprimert). Fila hentes først når innsjøen åpnes, og service workeren cacher den for bruk uten nett. Mellom kurvene løses bunnen som en Laplace-flate (`tour3d/innsjoBunn.js`): den treffer hver kurve eksakt uten å finne på rygger. Det dypeste bassenget blir flatt på innerste kurve, fordi NVE ikke oppgir hvor maksdypet står. Grunne innsjøer får dybden forsterket opptil seks ganger, og faktoren står skrevet i 3D så den ikke er skjult. Volumet er en opsjon på `create3dScene` og ikke en egen scene; bare terrengmeshen bygges av det senkede DEM-et, så nåler, stier og kameragulvet står på vannflata.

---

## 2026-11-20 — v8.0.18: Maksdyp på oppmålte innsjøer i Padling

Med `dybde`-laget på, som Padling slår på, står nå «maks 38 m» under navnet på innsjøer NVE har dybdekartlagt. Det samme vises i lang-trykk-lupen. Tallene er bakt fra laget «Dybdekart» i NVE Innsjødatabasen (`scripts/bygg-innsjodybder.mjs` → `src/lib/innsjoDybderData.js`, workflow `bygg-innsjodybder.yml`), nøklet på innsjønummeret `vatnlnr`, som innsjø-hentingen nå tar med. Dataene endres sjeldnere enn hvert år og hentes derfor ikke ved hver bygging, og de virker uten nett. `probe-innsjo-dybde` målte kilden først: 607 av 267 194 innsjøer har dybdekart, 53 % av dem over 10 km² og nesten ingen under 0,1 km². Laget har også ekte dybdekurver (`DybdeKurve`, `dybde_m`), som er neste steg. Dybde-knappen i Detaljer-fana vises nå også på innsjøkart uten sjø.

---

## 2026-11-15 — v8.0.17: Chatten viser Haikus svar igjen

Etter v8.0.16 kommer svaret fra Claude Haiku som et helt Anthropic-svar, og chatten viste «(Modellen ga et tomt svar — prøv å omformulere.)» selv om Haiku hadde svart, for eksempel at det høyeste punktet er Bergshammaren på 1260 moh. Tekstuttrekket i `lendeAi.js` behandlet alt med et `type`-felt som en hendelse fra gpt-oss-strømmen, og et Anthropic-svar har `type: "message"`. Det tilfellet går nå videre til innholdsblokkene, og en test holder det fast. Testen er sjekket i begge retninger.

---

## 2026-11-15 — v8.0.16: Første spørsmål i chatten avvises ikke lenger

Lende-chatten svarte «ikke tilgjengelig» på første spørsmål i en ny samtale, mens oppfølgingene gikk fint. AI Gatewayen gjetter formatet ut fra innholdet: med verktøykall i historikken leser den chattens OpenAI-form riktig, men første runde — bare systemprompt, spørsmål og verktøyliste — tolkes som Anthropics eget format, og da avvises verktøyene («tools.0: Input tag 'function' … does not match»). Det var også grunnen til at reserven tok første runde i Stormoen-samtalen. AI-Workeren oversetter nå hele forespørselen til Anthropics Messages-form for Claude-modellene (`cloudflare/ai-worker/src/anthropic.js`, testet): systemprompten løftes ut, verktøykall blir `tool_use`, verktøysvar blir `tool_result` i en bruker-melding, og verktøyene får `input_schema`. Klienten leste Anthropic-svar fra før. Røyktesten har fått nettopp denne forespørselen, så den feiler neste gang formatet gjettes feil.

---

## 2026-11-15 — v8.0.15: Én modell i chatten, diktering sendes med en gang

Trykker man på mikrofonen i Lende-chatten, sendes meldingen nå i det talegjenkjenningen er ferdig, uten et Send-trykk etterpå. Det man sier er meldingen, og et ekstra trykk er nettopp det man vil slippe med hendene fulle ute. Feltet fokuseres heller ikke lenger etter dikteringen, siden det bare åpnet tastaturet over svaret man venter på. Søkefeltene er uendret: der kommer treffene alt mens man snakker ferdig, og å velge det første treffet automatisk ville gjettet på vegne av brukeren.

Claude Haiku svarer nå gjennom AI Gatewayen. Det som stoppet den var bryteren «Require Provider Credentials» og at det ikke var kjøpt kreditt — ikke Zero Data Retention, som derfor er slått på igjen. Personvern på /om sier det: leverandøren sletter meldingene når svaret er sendt, mens Cloudflare fører en logg over forespørslene i Lendes egen konto, brukt til feilsøking. Reservemodellen (gpt-oss-120b) er fjernet: et svar fra en annen modell leses som at chatten er blitt dårligere, og i Stormoen-samtalen svarte reserven i første runde uten at noe var varig galt. Feiler Haiku, svarer Workeren nå 502 og chatten sier «Lende-chatten er ikke tilgjengelig akkurat nå. Prøv igjen om litt.» Er årsaken kjent, sier chatten den rett ut — «kreditten for chatten er brukt opp», «betalingsoppsettet er ikke i orden», «for mange forespørsler», «modellen svarte ikke i tide» — og ber bare om et nytt forsøk når feilen er forbigående; en ukjent årsak gjettes ikke på. Årsaken følger også med som `detalj` til konsollen og som X-Lende-Feil til røyktesten, som nå feiler med årsaken i stedet for å lete etter et reserve-hode.

---

## 2026-11-15 — v8.0.14: Personvern sier hva som tas vare på i chatten

Personvern på /om sier nå med enkle ord, for den som har chat-tilgang, hva som skjer med meldingene: Lende lagrer ikke samtalen, mens modellens leverandør og Cloudflare kan beholde dem en kort tid etter sine egne regler. Zero Data Retention i AI Gatewayen ble prøvd og slått av igjen, fordi den stoppet Claude Haiku med feil 7007; en kommentar i malen sier at teksten kan strammes om den slås på igjen.

---

## 2026-11-15 — v8.0.13: «Om Lende» får lukkede seksjoner og søk

Siden var blitt lang uten noen inndeling å orientere seg etter. Alt etter innledningen er nå sammenleggbare seksjoner (`<details>`), lukket fra start: Ikonet, Navnet, Mer enn bare kart, Skjermen, Nord er nord, Turkart, Ruteplanlegger, Rammeverk & kilder og Personvern. Turkart og Ruteplanlegger var to faner; som seksjoner finner søket begge. Øverst står et søkefelt som viser bare seksjonene som inneholder alle ordene, åpner dem og markerer treffene med CSS Custom Highlight API (nettlesere uten API-et får filtreringen uten fargen), med antall treff lest opp for skjermleser. Escape tømmer søket, og Personvern-lenka i innledningen åpner seksjonen før den ruller dit. «Nord er nord» sa fortsatt at kompassnåla zoomer ut; den bare roterer mot nord siden v7.8.34, og teksten sier nå det, pluss at et hold på nåla zoomer ut og at Preferanser kan bytte om de to.

---

## 2026-11-15 — v8.0.12: Chatten holder seg til kartet, og Workeren sier hvorfor Haiku feilet

Første deploy av v8.0.11 viste at `anthropic/claude-haiku-5.5` ikke svarte og at reserven (gpt-oss-120b) tok over — røyktesten ble rød som den skulle, men feilmeldingen fantes bare i Worker-loggen. Workeren sender den nå i headeren `X-Lende-Feil` når reserven svarer, med begge forsøkene (med og uten `reasoning`), så røyktesten viser årsaken direkte. Samtidig har chatten fått en absolutt temagrense i systemprompten: den svarer bare om kartet, stedene, terreng, turer og hvordan Lende brukes, og avviser alt annet — også spørsmål om hvilken modell den er — med én fast setning.

---

## 2026-11-15 — v8.0.11: Chatten går på Claude Haiku 5.5, og sender mindre

GLM-5.2 og Kimi K2.6 forsvinner fra Workers AI 20. november, og verken glm-4.7-flash eller gpt-oss-120b holdt mål i felt, så chatten går nå på `anthropic/claude-haiku-5.5` gjennom Cloudflare. Modellvalget i Utvikler-fana er fjernet sammen med Workerens hviteliste: Workeren eier modellen, og faller selv til gpt-oss-120b (`RESERVE_MODEL`) om Claude ikke svarer — svaret merkes da i chatten, og røyktesten i deploy-jobben blir rød, så en feil modell-id ikke skjules av at chatten virker. Klienten leser også Anthropics svarform (content-blokker, `tool_use`, `stop_reason`). Samtidig er det modellen får slanket: systemprompten er skrevet om fra 12 900 til 3 900 tegn ved å flytte bruken av hvert verktøy inn i verktøyets egen beskrivelse og stryke det som sto to steder, verktøydefinisjonene er kortet fra 17 500 til 13 300 tegn, og verktøysvar, kontekst og stinett-analysen går gjennom `kompaktForModell`, som tar bort tomme felt og kapper desimaler til det som betyr noe. Den faste delen av prompten står først og er lik fra melding til melding, så prompt-cachen kan treffe. Har brukeren tilgang til chatten, sier Personvern på /om nå hvilken modell som svarer og fra hvem (lest fra Workerens `/health`, så teksten følger et senere modellbytte), og at det du skriver — sammen med kartopplysninger og GPS-posisjonen når den er på — sendes dit. «Spør Lende» i punkt-arket står nå først i raden med UT.no og Google Maps, i stedet for nederst blant handlingene — fortsatt bare for den som har chat-tilgang.

---

## 2026-11-15 — v8.0.10: GLM-4.7-flash som kandidat, og reserve når en valgt KI-modell forsvinner

GLM-5.2 og Kimi K2.6 fases ut av Workers AI 20. november. Valgt i Utvikler-fana ville de da gitt en feilmelding i stedet for et svar, så `chatOnce` faller nå tilbake til standardmodellen (`gpt-oss-120b`) når den valgte modellen svarer 400, 404 eller 502. Svaret merkes «standardmodellen (… svarte ikke)», og valget i localStorage står, siden en 502 kan være forbigående; 401 og 429 gir ingen reserve, for der ville standardmodellen svart det samme. GLM-4.7-flash er lagt inn i hvitelista som kandidat: den ble forkastet som standard i juli 2026 fordi den tenkte på engelsk til budsjettet var brukt opp, men klienten leser nå begge svarformene og spør på nytt med fullt budsjett når svaret er kappet. Den koster $0,06 per million input-tokens mot gpt-oss' $0,35, og det er input som dominerer. Prisen på gpt-oss i `wrangler.toml` er rettet til dagens $0,75 ut.

---

## 2026-11-15 — v8.0.9: «Spør Lende» der snarvei-raden er skjult

Chat-knappen bor i snarvei-raden, og raden skjules når den rosa markeringen står (søkeresultat, chat-merke, delt sted), under måling og annotering — så nettopp der man har noe å spørre om, var chatten borte. Den rosa pillen, måleboksen og annoterings-indikatoren har nå en «Spør Lende»-knapp, og punkt-arket man får ved å holde fingeren på kartet har «Spør Lende om stedet» som første handling (arket blir liggende under chatten). Knappene kommer med kontekst: chatten får `markertSted` (navn og koordinater for markeringen), `valgtPunkt` (det holdte punktet med høyde, vann og nærmeste sted) og `maaling` (lengde, eventuelt areal, ende-punkter og høydeforskjell), og system-prompten sier at «her» og «dette stedet» viser til dem — så «hva er dette?» og «hvilket kulturminne ligger nærmest her?» besvares uten at man må si hvor. Stifinneren og følge-pillen hadde knappen fra før. Søkefeltet og bygge-chipene får ingen: de er forbigående, og raden kommer tilbake når de lukkes.

---

## 2026-11-15 — v8.0.8: Lende-chatten kjenner kulturminnene, målestasjonene og stiene i kartet

Chatten har fått verktøyet `kartinnhold` (`lib/kartInnhold.js`, ren og testet), som samler kulturminnene (Kulturminnesøk og Askeladden), NVEs målestasjoner og kartets stier og veier i én indeks og kan telle dem per kategori, søke på navn og type, finne det nærmeste av en type — også «hvilken gravhaug ligger nærmest en sti?» i ett kall — og beskrive ett objekt med typer og datering i klartekst. All telling og alle avstander regnes ut i koden: haversine mellom punkter, punkt mot linjestykke for stier. Dataene leses med de samme cache-nøklene som kartlagene, så de virker uten nett når lagene har vært hentet før. Treffene blir klikkbare pekere under svaret; et trykk lukker chatten, slår på laget og merker objektet med den rosa ringen. En tur mellom to objekter som tar en omvei på over 1,6 × luftlinja, sier nå fra om det i stedet for å late som tallet gjelder den rette stien. Turpanelet har fått «Spør Lende om turen», så man kan chatte videre uten å lukke turforslaget, og meldingslista er en `role="log"` med `aria-live`, med pekerne som en liste man går gjennom med piltastene.

---

## 2026-11-14 — v8.0.7: Test nye KI-modeller, tomme svar og fet tekst i chatten

Utvikler-fana har en ny modellvelger for chatten, så nye Workers AI-modeller kan sammenliknes uten en deploy: GLM-5.2 (Z.ai) og Kimi K2.6 (Moonshot) står ved siden av standarden gpt-oss-120b. Workeren godtar bare id-ene i `MODELLER` i `wrangler.toml` (pluss `MODEL`), og hvert svar merkes med modellen som skrev det mens en testmodell er valgt. Et tomt svar som var kappet av `max_tokens` — en resonnerings-modell bruker av samme budsjett til tenkingen — spørres nå om igjen én gang med Workerens fulle tak på 4 096, og blir det fortsatt tomt, sier chatten at budsjettet gikk med til tenking og logger råsvaret i konsollen. Fet og kursiv tekst vises som det, ikke som `**stjerner**`; tegnene rendres som segmenter og aldri som HTML.

---

## 2026-11-14 — v8.0.6: Arket får et areal-tak, riktig telling og søk i hele arket

Taket for hvor stort et ark kan bli er nå 32 × 32 km i stedet for ni fliser — 16 fliser med 8 km-fliser, med gulv på 2 × 2 og tak på 64 for små fliser. Ni ble satt da hver flis tok et halvt minutt å bygge; nå er det minnet som koster, og det følger arealet. Porten teller rutenett-celler og ikke lagrede kart, så to kart i samme celle ikke lenger tar to plasser (eieren fikk «bare plass til 2 av 3» på et ark med seks fliser). Mosaikken kapper taket etter gitter-sjekken, så et annet kart i nærheten ikke dytter en av arkets egne fliser ut, og radien følger taket — chatten regner likt. Kappingen av auto-fliser etter bygging er tatt ut: den telte i hele lagringen og kunne slette kanten av et annet ark. Søket i kartet finner nå navn i hele arket, også i fliser som ikke er lastet: navnene leses per flis, caches, og lista fylles på mens fliser utenfor minnet leses én om gangen.

---

## 2026-11-14 — v8.0.5: Kartutsnittet står der du forlot det etter ut.no

Åpnet man ut.no fra et innzoomet kart og trykket tilbake, kom Lende-kartet tilbake på hel dekning. Eksterne lenker åpnes i samme fane som standard, så siden lastes ut, og gjenopptaket av utsnittet i `router.js` gjaldt bare en kald start på «/». MapView legger nå utsnittet (senter, zoom, rotasjon) i sessionStorage på `pagehide`, som samme engangs-nyttelast mosaikk-promoteringen bruker, så kartet åpner der det sto — uansett hvilken lenke man forlot appen gjennom. Kommer siden tilbake fra bfcache, ryddes nyttelasten bort igjen.

---

## 2026-11-14 — v8.0.4: En oppdatering sletter ikke lenger de utvidede flisene

Hver versjonsoppdatering åpnet med «Kartet er slettet», enda kartet sto i «Mine kart». Årsaken var en regel fra tida med automatiske nabofliser: en auto-flis bygd med en annen app-versjon ble regnet som utdatert cache og slettet i det spøkelsesflisene ble tegnet. I dag bygges de flisene bare når brukeren trykker på en lende-pil, og hver PR bumper versjonen — så hver oppdatering slettet alle utvidelsene av arket, og sto man i en av dem, ble kartet slettet under en. Versjons-porten er fjernet: et ark bygd med eldre kode er fortsatt et gyldig ark. Fliser som allerede er slettet, kommer ikke tilbake.

---

## 2026-11-14 — v8.0.3: «Rammeverk og kilder» uten «Cloudflare-Worker»

Avsnittet i «Om appen» sier nå at værvarsel, kulturminner og vannmålestasjoner hentes gjennom Lendes egen lille server fordi kildene ikke kan spørres rett fra nettleseren, og at den samme serveren leverer OpenStreetMap-dataene klargjort én gang i måneden — samme grep som personvern-teksten i v8.0.2. CLAUDE.md er samtidig rettet om git-historikken: å skrive om master for å kvitte seg med gamle flis-utgaver ble målt til å spare om lag 3 MB av 138, så den ryddejobben er lagt bort.

---

## 2026-11-14 — v8.0.2: Personvern-teksten uten «Worker»

Avsnittet i «Om appen» om hva som sendes for å lage kartet snakket om «vår egen Worker», «Cloudflare-Worker», Overpass og Nominatim — ord som sier lite til den som ikke har bygget appen. Det sier nå det samme i vanlige ord: kartdata, værvarsel, kulturminner og vannmålestasjoner hentes gjennom Lendes egen server, som husker svarene en kort stund, men ikke hvem som spurte; svarer den ikke, hentes kartdataene rett fra OpenStreetMap, og et stedssøk går til OpenStreetMap. Den tekniske beskrivelsen under «Rammeverk og kilder» står som før.

---

## 2026-11-14 — v8.0.1: Arket dekker ikke lenger over naboflisa

Utvidet man Stormoen-kartet sørover, sto det en kilometerbred lys glipe uten relieff mellom arket og den nye flisa. Kartbyggeren klipper ikke flatene mot arkkanten, så skog, elver og jorder kommer med i hele sin lengde, opptil to kilometer utenfor arket. Fordi arket må vise naboflisene rundt seg, var det overskuddet synlig, og det ble tegnet oppå naboflisa, som ligger bak det aktive arket. Kartlagene klippes nå til arkets egen kant når kartet åpnes, så naboflisa vises helt inn til sømmen. Lagene står som før direkte under kartroten; GPS-prikken, spøkelsesflisene og overleggene klippes ikke. Feilen gjaldt alle kart med nabofliser, ikke bare dem som kom fra de nye OSM-flisene.

---

## 2026-11-14 — v8.0.0: Kartene bygges fra egne OSM-fliser

Fase 2 i `docs/PLAN_OSM_UAVHENGIG.md` er ferdig, og appen henter ikke lenger OSM fra Overpass når den slipper. Hele Norge bakes den 1. hver måned fra Geofabriks uttrekk til fliser på ~5,5 km, lastes opp i en egen R2-bøtte og serveres av proxy-Workeren under `/osm/`. Et nytt kart leser de få flisene det trenger på sekunder i stedet for å stå i kø hos et overbelastet Overpass-speil, og faller tilbake til Overpass bare når flisene ikke kan leses. Flisene har nøyaktig samme form som Overpass-svaret, så resten av kartbyggingen er uendret; målt mot Overpass rundt Vardåsen og Drøbak gir de nøyaktig de samme elementene. Store objekter som Tyrifjorden lagres én gang og deles mellom flisene, og i bøtta er flisene pakket per breddegrad × lengdegrad fordi Cloudflares API ikke tar titusenvis av opplastinger på rad. Dataene er inntil en måned gamle, og datoen for siste bake står nederst i hovedmenyen og i «Om appen», som også viser når neste kjøring er. Utvikler-fanen viser om kartet kom fra flisene eller Overpass, og MCP-verktøyene bruker flisene også. «Om appen» og utsnitts-velgeren sier nå hvor dataene kommer fra, og personvern-avsnittet at kartutsnittet går til vår egen Worker og bare til Overpass når den ikke svarer.

---

## 2026-11-14 — v7.9.39: OSM-baken — første trinn i fase 2

Første PR i fase 2 av `docs/PLAN_OSM_UAVHENGIG.md`: et bake-skript som gjør Geofabriks Norge-uttrekk om til fliser på et fast gitter (0,05° × 0,1°, ~5,5 km), i nøyaktig den formen Overpass svarer med `out geom` — så `mapBuilder` kan lese dem uendret. Utvalget leses av `buildOverpassQuery` selv (`osmSelektorer` i `lib/osmFlis.js`), så en ny linje i spørringen havner i flisene ved neste bake uten en liste nummer to å holde i takt; osmium filtrerer grovt på nøkler, og den eksakte testen (regex, flere krav på rad, `!~`) er vår. Relasjoner får medlemmenes geometri i et eget pass. Et element havner i flisene STREKENE går gjennom, ikke alle flisene boksen dekker, og et stort element i flere fliser (fjorder, nasjonalparker, skiløype-relasjoner) lagres én gang som en delt fil flisene peker på — første måling med dobbelt så store fliser og boks-tildeling ga 9 MB gzip for Oslo-flisa og 829 fliser for et utsnitt på femten. Klienten bruker Overpass' egen regel for hva som er med i et kart (en strek krysser kartet), ikke at boksene overlapper. Workflowen `bygg-osm-fliser.yml` baker et utsnitt rundt Asker og Drøbak på hver PR som rører baken og sammenligner element for element med Overpass; manuelt uten utsnitt måler den hele landet. Ingenting lastes opp ennå, og appen bruker ikke flisene — lagring i R2 og klienten kommer i neste trinn.

---

## 2026-11-14 — v7.9.38: Pilene på kartkanten venter ikke lenger på Overpass

Siste del av fase 1 i `docs/PLAN_OSM_UAVHENGIG.md`. Kant-utvidelsen — de åtte pilene, «Fyll hullene» og «Gjør arket firkantet» — bygget hver flis med full OSM, og ventet derfor like lenge på Overpass som nye kart gjorde før N50-arket. Nå får de samme frist: kommer ikke OSM innen fire sekunder etter at DEM, vann og N50-stier er inne, lagres N50-arket som flisa og tegnes i mosaikken med en gang, mens OSM-arket bygges i bakgrunnen og skriver over den når det kommer. Mosaikken tegnes på nytt én gang når alle bakgrunnsbyggene har svart, ikke per flis. Feiler Overpass, blir N50-arket stående. Et OSM-ark for en flis som er kappet bort i mellomtida, lagres ikke. Røyktesten for N50-arket bygger nå også en kant-flis med Overpass blokkert.

---

## 2026-11-14 — v7.9.37: Kystkart blir kyst uten Overpass — havmasken svarer

Fase 1 av `docs/PLAN_OSM_UAVHENGIG.md`: kyst-svaret uten Overpass. Kyst-gaten krever to ting — havflate-piksler i DEM-et og bevis for saltvann — og saltvanns-halvdelen kom fra en kystlinje-probe mot Overpass. Når Overpass ikke svarte, ble N50-arket bygget som innland, uten sjø, på hvert kystkart. Nå svarer en bakt havmaske først: N50 Arealdekke «Havflate» rasterisert til ~1 km-celler, én bit per celle (`lib/havmaske.js`, `public/data/n50-hav/`, 245 KB / 16 KB gzip, 19 856 havflater fra alle 15 fylker). Den er lokal og cachet av service workeren, og den bruker ingen av de to Overpass-plassene per IP — proben fyres bare når masken ikke vet (ikke bakt, offline, Svalbard). DEM-havflaten er fortsatt et krav, så masken alene kan ikke gjøre et innlandskart til kyst. Kontrollert mot tolv steder: Drøbak, Henningsvær, Kolstadøya, Kirkenes og Lindesnes er kyst; Vardåsen, Mjøsa, Tyrifjorden, Hattfjelldal, Gjende, Rondvassbu og Røros er innland. Utvikler-fanen sier nå hvem som svarte (`saltvann JA (havmaske)`). Baken kjøres med `bygg-n50-areal.yml` og `typer = hav`. Røyktesten for N50-arket bygger nå også Drøbak med Overpass blokkert og krever at kartet blir kyst.

---

## 2026-11-14 — v7.9.36: N50-arket får veger og jernbane fra Kartverket

Fase 1a av `docs/PLAN_OSM_UAVHENGIG.md`. N50-baken har fått et andre lag: `--lag veg` baker bilvegene (E, R, F, K og P) og jernbanen fra N50 Samferdsel til en egen katalog, `public/data/n50-veg/` — 883 577 linjer, 199 fliser, 18,8 MB (15,2 MB gzip). Egen katalog fordi manifestet er klientens cache-nøkkel: vegene i sti-katalogen ville gitt hver sti-flis en ny nøkkel og sendt alle brukere ut i full nedlasting for stier som ikke hadde endret seg. Formatet er det samme med én flagg-byte per linje for tunnel og bru (v3); sti-baken er fortsatt v2 og byte-identisk. Vegene brukes BARE i N50-arket — der OSM er inne, har OSM alle vegene, og en N50-veg noen meter ved siden av sin OSM-tvilling ville vært en dobbel strek. De får OSM-tagger (E → trunk, R → primary, F → secondary, K → residential, P → service, bane → rail), så symbolisering, ruting og navnelag behandler dem som vegene de står i stedet for. Manifest-cachen i `n50StiFetcher` er nøklet per katalog, samme felle som arealdekket gikk i med to kataloger. MCP-Workeren leser vegflisene fra Pages (`N50_VEG_BASE`). Banneret sier nå «stier, veger og vann fra Kartverket».

---

## 2026-11-14 — v7.9.35: Nye kart venter ikke lenger på Overpass — N50-arket kommer først

Fase 1b av `docs/PLAN_OSM_UAVHENGIG.md`. Når DEM, NVE-vann og de bakte N50-flisene er inne og OSM ikke har svart innen 4 s, bygges kartet av det vi har — N50-stier, Turrutebasen, innsjøer, elveflater, skog, myr og bre — og lagres som kartet. OSM-arket bygges i bakgrunnen og erstatter det når Overpass svarer; feiler Overpass, blir N50-arket stående, og banneret sier at kartet mangler OSM-detaljene i stedet for at det «viser bare terreng». Kyst-svaret og det kyst-oppgraderte DEM-et henger også på Overpass, så N50-arket tar bare det de rekker innen fristen og bygges som innland ellers (en manglende sjø fylles inn av OSM-arket; en falsk DEM-sjø ville flommet land). Kant-utvidelsen bygger fortsatt fullt og venter på OSM. MCP-verktøyene bygger N50-arket når Overpass feiler og sier fra med `utenOsm`; fasit og probene krever fortsatt OSM. Ny røyk-sjekk (`npm run royk:n50ark`) blokkerer Overpass i Chromium og bygger et ekte kart: N50-arket sto etter 14 s. Vegene fra N50 (fase 1a) kommer i neste leveranse.

---

## 2026-11-01 — v7.9.34: Avhengigheter fra Dependabot tatt inn (#521, #508, #493, #462)

De fire åpne Dependabot-PR-ene tatt inn på egen gren. Appen: vue 3.5.44, vue-router 5.4.0, three 0.186.1, @vitejs/plugin-vue 6.0.10, playwright 1.64.1, @napi-rs/canvas 1.0.13, linkedom 0.18.14, source-serif-4 5.3.1. Workerne: wrangler 4.152.0 i alle tre; i MCP-Workeren også agents 0.23 → 0.30.1 og zod 4.6.7. `agents` er 0.x, så minor-hoppet er brytende selv om Dependabot la det i patch/minor-gruppen — `boot:workers` og `mcp:protokoll` er grønne, og `createLegacyMcpHandler` finnes fortsatt. To avvik fra robotens forslag: `@modelcontextprotocol/sdk` er 1.32.1 og ikke 1.32.2, fordi agents 0.30.1 krever nøyaktig 1.32.1 som peer (robotens lockfile brøt det), og rot-treet følger samme versjon så de to katalogene ikke spriker. Versjonene er låst til det roboten foreslo og ikke nyere, i tråd med 7-dagers ventetiden fra v7.9.31.

---

## 2026-11-01 — v7.9.33: Plan for kart uten å vente på Overpass

Ingen kodeendring. `docs/PLAN_OSM_UAVHENGIG.md` beskriver den vedtatte planen for å få Overpass ut av den kritiske stien: fase 1 legger N50-veger inn i baken og bygger et N50-ark når OSM ikke har svart innen få sekunder (OSM blir påfyll), fase 2 baker OSM selv fra Geofabriks Norge-uttrekk til fliser i R2 i samme JSON-form som Overpass svarer med. Målingene fra 1. november står i planen, og CLAUDE.md peker dit fra merknaden om kritisk sti.

---

## 2026-11-01 — v7.9.32: Overpass-429 — vent på ledig plass, og ikke bruk den på proben

v7.9.30 rettet ikke feilen. En reproduksjon i Chromium fra GitHub viste den ekte årsaken: overpass-api.de gir hver IP to plasser, og tetthets-proben som fyres rett før hovedspørringen gir opp etter 8 s mens plassen fortsatt er opptatt — så hovedspørringen fikk 429. Backoffen var 1,5 og 4 s, og på mobilnett deler mange brukere samme IP (CGNAT), så tre 429 på rad ga et kart uten stier. Nå: (1) ved 429 spør vi `/api/status` hvor lenge det er til neste ledige plass og venter så lenge (5–45 s, 15 s om statusen ikke svarer), og vi prøver fire ganger i stedet for tre; (2) proben hoppes over for ark på 4 km eller mindre, der den nesten aldri endrer noe, og server-taket dens følger klient-taket så en oppgitt sondering ikke holder plassen; (3) private.coffee er fjernet igjen — den henger, og et speil som henger holder hele kappløpet og dermed neste forsøk mot overpass-api.de i opptil 60 s. Målt i Chromium etterpå: 2 km uten 429 på 34 s, 8 km med én 429 som ventes ut, 59 s.

---

## 2026-11-01 — v7.9.31: Dependabot venter 7 dager på nye versjoner

Dependabot foreslår ikke lenger en ny pakkeversjon før den har ligget ute i 7 dager (major-versjoner 14) — `cooldown` i `.github/dependabot.yml`, for alle fire npm-katalogene og GitHub Actions. Kaprede npm-versjoner blir som regel oppdaget og trukket i løpet av timer til et par døgn, så ventetiden gjør at vi aldri er blant de første som henter dem. GitHubs standard er 3 dager. Sikkerhetsoppdateringer er ikke omfattet og kommer som før.

---

## 2026-11-01 — v7.9.30: Nye kart får stier igjen — Overpass får 60 s per forsøk

Nye kart stoppet på «Fikk ikke lastet stier og detaljer. Kartet viser bare terreng nå.» Målt fra en GitHub-runner med en ekte spørring (4 × 4 km i Hole): overpass-api.de brukte 39 s til første byte, mens klient-taket per forsøk var 30 s — så hvert av de tre forsøkene ble avbrutt rett før svaret kom. De andre speilene hjalp ikke: overpass.kumi.systems svarer ikke i det hele tatt, overpass.openstreetmap.fr svarer nå 403 («only available to white-listed usages») på nettleser-kall med Origin, og maps.mail.ru gir 504. Baseline-taket er hevet til 60 s og skaleres med 0,5 s per km² over 16 km² opp til 120 s (8 × 8 km-arket får 84 s), og serverens `[timeout:N]` følger som før. Det døde kumi-speilet er byttet med overpass.private.coffee, som svarer, men tregt og med eldre data — det er en reserve, ikke en vinner. openstreetmap.fr står igjen fordi headless/MCP/fasit fortsatt får svar derfra.

---

## 2026-10-27 — v7.9.29: Personvern-teksten sier hva Wikipedia og SNL får

Personvern-seksjonen i «Om Lende» la Store norske leksikon og Wikipedia i samme liste som kildene kartet bygges fra, men de får noe annet og bare på forespørsel: ved langt trykk på kartet eller Info-snarveien sendes punktets koordinater til Wikipedia (geosearch, nærmeste artikkel) og stedsnavnet til SNL, som ikke har koordinater. Det har nå sitt eget avsnitt, som også sier at punktet er brukerens posisjon om det er der man trykker. Nominatim står som det det er — søketeksten, ikke kartutsnittet.

---

## 2026-10-27 — v7.9.28: Personvern-seksjon i «Om Lende»

«Om Lende» (/om og hovedmenyens «Om appen») har fått en egen personvern-seksjon nederst. Den sier det som faktisk er sant i koden: ingen konto, ingen informasjonskapsler og ingen analyse eller sporing; kart, ruter, GPS-spor og markeringer ligger i nettleserens IndexedDB og innstillingene i localStorage; kartutsnittet sendes til de åpne kildene (OSM, Kartverket, NVE, Miljødirektoratet, SNL, Wikipedia, BRouter) og via vår Cloudflare-Worker til MET, Kulturminnesøk og NVE HydAPI; og delte kartfiler tar aldri med GPS-spor eller markeringer. Øverst i «Om» står en «Personvern»-lenke som ruller ned til seksjonen — både på /om (vinduet ruller) og i modalen (modal-kroppen ruller); rullingen finner nærmeste rullbare forelder selv i stedet for `scrollIntoView`, som også ville rullet overflow-hidden-forfedre. Legges det til en ny ekstern kilde, skal den nevnes her.

I samme slengen: vite 8.3.0 → 8.3.5 for et nytt high-varsel (GHSA-9jrq-w75r-8gcw m.fl.) som stoppet `npm audit --omit=dev`-gaten i CI. `npm audit fix` kræsjer på npm 10 (`edgesOut`), så lockfila er oppdatert med npm 11.

---

## 2026-10-17 — v7.9.27: Skogsveien er en hul veg — to mørke kanter med lys kjerne

Skogsveien (504) var én heltrukken mørk strek, i Turkart gråbrun, med en lys kant som falt tilbake på bakgrunnsfargen og derfor ikke syntes. Den gikk i ett med høydekurvene (én brun strek) og kraftlinja (én svart strek med tverrmerker). Nå tegnes den som en hul veg: to mørke kanter med en smal, lys kjerne — en form ingen annen linje på kartet har. Totalbredden er uendret (som småvegen), men kjernen er smal (0,08 mm), så kantene er over tre ganger så tunge som småvegens og veien leses som en dobbeltstrek og ikke som en smal småveg. Den er bygd som 501–503 (kant + kjerne) og følger vei-passene, så den kobler rent i kryss. Alle temaer har fått et eget kant/kjerne-par; i mørke temaer er kjernen bakgrunnen, så veien blir to lyse streker. I tunnel stiples kanten og kjernen skjules. Kartene må bygges på nytt for å få det nye symbolet.

I samme slengen: `npm audit fix` i rot-treet (dompurify 3.4.17, source-map-js 1.2.2 m.fl.) for to nye sårbarhetsvarsler som stoppet `npm audit --omit=dev`-gaten i CI.

---

## 2026-10-01 — v7.9.26: Sporing sentrerer kartet på deg, grend/gård-navn viker for snarvei-raden

**Sporing.** Trykk på snarveien flytter nå utsnittet så blå prikk står 30 % ned fra toppen — midt i den delen av kartet sporingsskuffa (ca. 40 % nedenfra) ikke dekker — og zoomer godt inn (minst 12×, aldri ut). Kommer første GPS-fix først etter trykket, sentreres det når den kommer; lukkes skuffa før det, droppes ønsket.

**Navn under snarvei-raden.** Declutteren regnet med et estimert navneformat (gjettet boks, foreldet cache), og et stort grend/gård-navn kunne strekke seg inn under raden uten at estimatet merket det. Navn nær raden sjekkes nå mot sin EKTE skjermboks før de får stå.

---

## 2026-10-01 — v7.9.25: Toppnavn skjules riktig under snarvei-raden

Et stort navn som «Åsli» ble aldri skjult under snarvei-raden. Toppnavn er start-forankret (x = 2 mm), så teksten strekker seg helt til høyre for toppens punkt, men declutteren la boksen sentrert på punktet — halve teksten for langt til venstre, og ved nærbilde nok til at den ikke traff raden. Kandidatboksen sentreres nå på tekstens egen bbox (`senterForskyvning`). Rettingen i v7.9.24 (unike id-er) traff ikke årsaken.

---

## 2026-10-01 — v7.9.24: Navnetvillinger skjules under snarvei-raden, GPS av fjerner prikken, Sporing starter direkte

**Navn under snarvei-raden.** Declutteren nøklet hvert navn på navnet alene, så gården «Åsli» og fjellet «Åsli» delte synlighet: vant den ene plass, ble den andre stående også der den lå under snarvei-raden. Nøkkelen er nå navn + posisjon (`kandidatId`), som er unik og stabil mellom pass.

**Blå prikk.** Å slå av Posisjon stoppet GPS-en, men `useUserPosition.stop()` lot siste fix stå, så prikken ble hengende. `stop()` nullstiller nå posisjonen.

**Sporing.** Snarveien starter GPS og opptak med én gang (et nytt trykk under opptak åpner bare skuffa). GPS-feil- og «utenfor kartet»-varslene har fått knappen «Opprett nytt kart der du er», som henter posisjonen og bygger via «Mine kart».

---

## 2026-10-01 — v7.9.23: Sporing tegner alltid linje

Valgknappene Linje / Fotspor / Brødsmuler i Sporing er fjernet. Spor tegnes alltid som linje med marsjerende prikker; fotspor- og brødsmule-tegningen, `setStyle` og den lagrede stilen (`lende:track-style`, `trackStyle` per kart) er tatt ut. Gamle kart med en lagret stil tegnes som linje, og feltet ignoreres.

---

## 2026-09-25 — v7.9.22: «Om Lende» og Innstillinger forteller om den nye høydekurve-trappen

Høydekurve-punktet under «Teknikken» i «Om Lende» sier nå hvilke ekvidistanser som finnes (5/10/20/25/50 m) og hvilke kartbredder de krever: 5 m opp til og med 4 km, 10 m til og med 6 km, 20 m til og med 10 km, mens 25 og 50 m alltid går. Info-teksten under kartbredden i Innstillinger sto igjen med den gamle trappen fra før v7.9.21 («fra 6 km krever de 20 m») og er rettet til den samme.

---

## 2026-09-25 — v7.9.21: Høydekurver hver 5 m er tilbake, og trappen er rettet

Orienteringsfolket har talt: 5 m ekvidistanse er igjen et valg, både i «Flere valg» og i Innstillinger, for ark opp til og med 4 km. Resten av trappen i `equidistanceRules.js` er rettet til inklusive grenser: 10 m opp til og med 6 km, 20 m opp til og med 10 km, og 25 og 50 m uten sperre som før. Auto (ingen eget valg, og snarvei-kart fra søk/GPS) går aldri under 10 m (`AUTO_EQ_GULV_M`) — 5 m er et valg man tar bevisst. En naboflis arver nå 5 m fra en 5 m-flis i stedet for å klemmes til 10, så sømmen ikke møter to kurvetettheter. Knapperaden i pickeren er flex-wrap som Format-raden, og hinttekstene og MCP-skjemaene beskriver den nye trappen.

---

## 2026-09-25 — v7.9.20: Skisporet-lenken er fjernet

Knappen «Skisporet» i turkartets infopanel er borte, sammen med `buildSkisporetUrl` og testen dens. Eieren ønsker ikke å sende brukere til en tjeneste som stengte inne løypedata som tidligere var fritt tilgjengelige, og dyplenken åpnet dessuten ikke valgt posisjon. Ski-instruksen i Lende-chat og MCP (`SKI_VEILEDNING`) henviser ikke lenger videre for føremelding — den sier fortsatt at kildene ikke vet noe om føre eller preparering, og at en løype aldri skal påstås preparert. UT.no og Google Maps står som før.

---

## 2026-09-24 — v7.9.19: Kartstilen «Vinter», belyste og ubelyste løyper, Turrutebasen-skiløyper og Skisporet-lenke

Ny kartstil «Vinter»: et print-aktig ark med mye hvitt, blekt vann og dempet skog, der ski- og lysløyper er røde og synlige som standard sammen med slalåmbakker og heistraséer. Løypene tegnes også over vann, som de ofte går om vinteren. Skiløype-symbolet skiller nå belyst fra ubelyst: prikkene er lyset, så en løype uten `lit`/`piste:lit=yes` er linja alene, og laget heter «Ski- og lysløyper». I tillegg hentes Turrutebasens `Skiløype`-type (med belysning fra kilden) som en sekundærkilde på restbudsjettet, i appen og i headless, og strekk som OSM alt har som skiløype tas bort. Infopanelet har fått en «Skisporet»-knapp ved siden av UT.no og Google Maps som åpner omtrent samme kartutsnitt for live føremelding. Lende-chatten har fått en egen instruks om skiløyper, slik den har for sykkelruter: «vis skiløypene» slår på laget, «jeg skal på ski» bytter til Vinter, og den forstår «skiløyper», «langrenn», «skiheis» og «slalåm» som lagnavn. Den forklarer at prikkene betyr lys, og sender spørsmål om føre videre til Skisporet-knappen i stedet for å gjette. MCP-verktøyet `juster_kart` har fått samme veiledning, både i stdio-serveren og i Workeren, fra én delt tekst i `kartStiler.js`. Laget er fortsatt av som standard i alle andre kartstiler, og kart må bygges på nytt.

---

## 2026-09-24 — v7.9.18: Lysløyper vises også der de er skogsvei eller sti om sommeren

En lysløype som også er en skogsvei eller sti — som «åttetallet» vest for MIF-hytta ved Bremsåsen — ble bare tegnet som vei. Klassifiseringen gir hvert OSM-objekt ÉN kode, og vei-reglene står først, så en `highway=track` med `piste:type=nordic` havnet aldri i lysløype-laget. Nå får en vei eller sti som også er skiløype en ekstra 510-kopi, og lysløypa tegnes oppå veien. I tillegg er løyper som bare er kartlagt som en `route=piste`-relasjon over eksisterende veier nå med: relasjonene ble hentet fra Overpass, men filtrert bort sammen med buss- og turrute-relasjonene, og selv om de kom gjennom hadde de ingen egen geometri. Medlems-veiene tegnes nå som lysløype, uten dobbelttegning når en vei alt er løype-tagget selv. Laget «Lysløype» er fortsatt av som standard, og kart må bygges på nytt.

---

## 2026-09-24 — v7.9.17: Lysløypa er en gul linje med gule forhøyninger

Lysløypa (510) var oransje prikker med luft imellom, og i en tett stadion-rundløype som på Konnerud var det vanskelig å se hvor løypa svingte — særlig i mørke temaer der prikkene ble mørke. Nå tegnes den som en heltrukket gul linje (0,22 mm) med gule prikker (0,55 mm) oppå, og hele symbolet har ett tynt sort omriss. Omrisset rundt hver prikk tegnes ikke over den gule linja: kartet legger fire tvillinger i rekkefølgen omriss-linje, omriss-prikk, gul linje, gule prikker, så begge de sorte ligger under begge de gule og omrisset blir en kant rundt det samlede symbolet. Prikk-omrisset arver prikkenes egen stipling, så rytmen er alltid den samme. Under et drag, der stiplingen skrus av, blir løypa et gult bånd med sort kant i stedet for en svart strek. Mørkt tema har fått en gul variant; monokrom-temaene beholder sin egen tone. Tegnforklaringen viser det samme symbolet. Kart må bygges på nytt for å få den nye formen.

---

## 2026-09-24 — v7.9.16: Stitypene skilles bare på strekbredden

Med v7.9.14 fikk alle stiene samme hvite casing, men stitråkket (507) beholdt dobbelstreken med lang luft — og inne i hvit casing leste den som en liten veg. Nå er 505, 506 og 507 samme symbol: samme casing (0,18 mm), samme stiplingsmønster og samme farge. Det eneste som skiller dem er bredden på den svarte, stiplede streken: 0,10 mm for godt løp (505), 0,085 mm for uklar sti (506) og 0,07 mm for stitråkk (507). Mønsteret står i faste mm og ikke lenger som calc()-faktorer av strekbredden, fordi faktorer ville gitt tre ulike rytmer for tre bredder — nettopp det som ikke skal skille dem. Strekbredden følger fortsatt strek-skalaen og «Stier»-slideren. Kart må bygges på nytt for å få den nye formen.

---

## 2026-09-24 — v7.9.15: Stiene øverst i tegnforklaringen, og versjonen kan kopieres

«Veier & stier» er flyttet til første seksjon i tegnforklaringen, fordi det er den man slår opp oftest på et turkart. I hovedmenyen er det mer luft under bunnen, så versjonslinja ikke ligger klemt mot skjermkanten. Et trykk på «Versjon x.y.z» kopierer nå «Lende vx.y.z» til utklippstavla og sier fra i statuslinja. Det virker både i menyen og på Om-siden, siden de deler komponenten. Fallbacken er execCommand der navigator.clipboard mangler (http, eldre WebView).

---

## 2026-09-24 — v7.9.14: Alle stier har samme form, og skogsvegen er like bred som småvegen

Stiene var et lappverk: 505 hadde 0,22 mm hvit casing, 506 0,18 mm, og stitråkket (507) ingen i det hele tatt — så den minste stien var en løs grå stump ved siden av de hvit-kantede, og tre stityper så ut som tre ulike ting. Nå har alle tre SAMME ytre form: 0,18 mm lys casing og 0,1 mm strek, og i Turkart, Padling og Print samme strek- og casing-farge. Det eneste som skiller dem er stiplingen INNE i casingen — tett strek (505), kortere strek med mer luft (506), dobbelstrek med lang luft (507). Casingen er ikke bredere enn småvegen (503, 0,18 mm), så en sti aldri veier mer enn vegen. Brukervalgt sti-bakgrunn treffer nå også 507. Skogsvegen (504 — skogsbilveg, traktorveg og N50-traktorveg; det er den mørke streken med lys kant, gang- og sykkelveger tegnes ikke) var 0,16 mm strek i 0,30 mm casing, altså dobbelt så bred som småvegen den er et trinn under. Den har nå samme totalbredde som småvegen: 0,12 mm strek i 0,18 mm casing. Kart må bygges på nytt for å få den nye formen.

---

## 2026-09-24 — v7.9.13: Stitråkket er en dobbelstrek som følger strekbredden

Prikkene fra v7.9.12 ble «kampesteiner i et steingjerde» så snart strek-skalaen gikk opp: bredden fulgte `--stroke-scale`, mens `stroke-dasharray` sto i faste mm, så en tykkere strek fylte igjen lufta. Stitråkket (ISOM 507) er nå ISOM-ens dobbelstrek — strek, kort luft, strek, lang luft — med rette ender (butt cap), og mønsteret er FAKTORER av den effektive strekbredden: `--w` = 0,1 mm × `--stroke-scale` × «Stier»-slideren, og dasharray er `calc(var(--w) * faktor)` per ledd (ny `lib/strekMonster.js`). Strek og indre gap er ISOM-forholdet (5,5 og 1,4 × bredden). Gruppegapet er økt fra ISOM-ens 4,4 til 24 × bredden: med ISOM-gapet fikk 507 mer blekk per mm enn både 505 og 506, og sti-stigen (tydeligst sti er fastest) ville snudd. 24 holder 507 under 506 og gir fortsatt to hele dobbelstreker på en stibit på 18 m. Hvert kartstil-tema setter faktorene selv (`--iso-507-dash-faktor`, `--iso-507-gap-indre-faktor`, `--iso-507-gap-gruppe-faktor`), så gruppegapet kan finjusteres alene. Faktorene har nye navn med vilje: kart bygget før v7.9.13 har `var(--iso-507-dash, …)` bakt inn og ville lest 5,5 som 5,5 meter, så det gamle navnet får fortsatt mm. «Stier»-slideren setter nå også `--strek-sti`, så mønsteret følger bredden den gir. Stige-testen måler blekk per mm og lengste luft i stedet for streklengde.

I samme leveranse følger ALLE stiplinger den effektive bredden, ikke bare 507: 505/506 (temaenes faktorer), kurvehjelperen 103, 305, overlay-streken på 515 og tunnel-stiplingen på vegene (501–504) og jernbanen. Mønsteret er det samme som før ved nøytral skala — faktorene er de gamle mm delt på bredden — men ved skala 1,6 vokser luft og strek med streken i stedet for å gro igjen. Ingen stipling er lenger bakt i faste mm, og en test holder det slik. Celle- og flis-sømmene ble undersøkt og står urørt: bucketingen tildeler hele features til én celle, så dash-fasen brytes ikke, og naboflisene tegner hver sin way helt.

---

## 2026-09-24 — v7.9.12: De minste stiene er prikker, ikke streker

Stitråkket (ISOM 507, umerket N50-sti og de svakeste OSM-stiene) er den eneste stien uten lys underlinje, og i Turkart, Padling, Print og Mørk ble den tegnet med 0,14 mm lange streker og 0,12 mm luft — altså samme form som de større stiene, bare uten casing, og eieren så den som en svart stiplet strek. Nå er den tette prikker i basen og i hvert tema: 0,10 mm brede (fra 0,08), 0,01 mm dash med rund cap og 0,16 mm periode, så det står 0,06 mm luft mellom prikkene. Skillet mot 505/506 er beholdt og tydeligere enn før: de har streker på lys underlinje, 507 har prikker rett på kartet. Regelen i `kartStiler.test.js` om at 507 skulle ha lengre periode enn 505 er byttet mot en regel om formen (prikk mot strek), og sti-prikker-testen krever nå prikk-formen også i temaene.

---

## 2026-09-24 — v7.9.11: Grove OSM-stier kappes strekk for strekk

v7.9.10 rettet ikke stien sør for Sandtjern. Regelen krevde at 85 % av HELE den
grove OSM-stien (way/781269559) lå nær en detaljert rute, og at ruta var fin
over hele lengden. Den merkede N50-stien dekker bare den nordre halvdelen av
streken, og mange N50-stier har ett spenn på over 100 m et sted, så regelen slo
aldri inn. Nå vurderes begge sider strekk for strekk: hvert segment av en grov
OSM-sti som ligger innenfor 80 m av en rutes korte spenn (≤ 100 m) kappes bort,
og resten av stien står igjen som egne biter. Det holdt ikke alene: tre av
segmentene ligger 110–215 m vest for DNT-ruta, altså utenfor 80 m. Et grovt
mellomstrekk som er dekket i BEGGE ender av samme sti, bare har spenn over
100 m og ligger innenfor 250 m av ruta, er derfor samme sti tegnet feil og
faller også bort. En forskjøvet bit i enden av en sti, eller et strekk som er
tegnet detaljert, står. Kjøreveger røres fortsatt ikke.

---

## 2026-09-24 — v7.9.10: Grove OSM-stier viker for detaljerte ruter

Øst for Sandtjern og Gamledammen i Finnemarka tegnet Lende stien som en rett
strek, mens ut.no viste den buktende DNT-ruta over Hovlandsfjellet. Streken var
OSM (way/781269559, merket `fixme=resurvey;N50`): ni punkter over 1,9 km, med
opptil 437 m mellom to av dem. Turrutebasen og den merkede N50-stien har den
ekte geometrien, men uttynningen i `linjeDedup.js` spør bare om en rute ligger
nær en linje vi alt tegner — og DNT-ruta slynger seg rundt den rette streken med
19 m i snitt, så av 2,5 km sto to stumper på 86 og 93 m igjen. Nå fjernes en
OSM-sti (path/footway/bridleway) som har et spenn over 150 m, og som for minst
85 % av lengden ligger innenfor 80 m av en detaljert rute (ingen spenn over
100 m), før uttynningen kjører; ruta tegnes da i sin helhet der streken lå.
Kjøreveger røres ikke. Appen og headless (MCP/fasit) bruker samme
`fjernGrovOsm`, og probe-scriptet som fant årsaken er fjernet.

---

## 2026-09-19 — v7.9.9: Lende tar farge etter systemet

Velger du blått som temafarge i operativsystemet, er Lende nå mørkeblå i mørkt
tema og lyseblå i lyst. CSS-en kan lese fargen (`AccentColor`), men bare der
nettleseren støtter den — Firefox og Safari gjør det, Chromium gjør det ikke, og
det er målt og ikke antatt: `CSS.supports('color', 'AccentColor')` er false i
Chromium 141, altså også i Chrome på Android, og Android eksponerer ikke
Material You mot nettet på noen annen måte. Tonen er derfor en progressiv
forbedring bak en @supports-port, og der porten er stengt er UI-en
byte-identisk med i dag.

Modellen er «bare kuløren» og ikke «bland inn aksenten», og det er hele grunnen
til at den kan testes. Hvert flate-token beholder sin EGEN lyshet og får
aksentens kulør med et klemt metningstak — `oklch(from AccentColor 0.1767
min(c, 0.028) h)`. Fordi lysheten står fast, er kontrasten mot teksten, som ikke
tones, bundet uansett hvilken farge brukeren har valgt: `systemAksent.test.js`
sveiper alle 360 kulører mot hvert tekstnivå på hver flate og krever AA. En
color-mix-variant ville flyttet lysheten med fargen, og da er kontrasten en
gjetning per bruker. `min(c, tak)` og ikke et fast tall, slik at en grå
systemfarge gir en grå app og ikke en rød.

Takene er per token og ikke per tema, fordi sRGB er en kjegle: jo nærmere hvitt
eller svart, jo mindre metning får plass. Lyst `--color-surface-2` og
`--color-overlay` er rent hvitt, der taket er 0,0002, og står derfor uten tone.
Holder vi oss innenfor sRGB, maler alle motorer likt — utenfor klipper Chromium
per kanal mens CSS Color 4 foreskriver metnings-reduksjon, og da spriker de.

Hovedmenyen har sin egen palett og tones med. Den er den største flata i appen,
og `--am-bg` er dessuten nøyaktig samme tone som lyst `--color-modal`, så en
utonet meny ville gitt én blå halvdel og én grå med to toner som skal være like
side om side. Bare flatene tones; `--am-text`, `--am-dim` og den grønne
`--am-accent` står. Menyens `--am-dim` i lyst tema er senket ett hakk i OKLCH
(#6d7164 → #616558, samme kulør og metning): den målte 4,54:1 mot papirtonen og
3,89:1 mot `--am-surface`, altså under AA på den ene, og enhver kulør kostet de
siste hundredelene mot papiret. Den klarer nå AA mot alle tre menyflatene i alle
360 kulører.

Til slutt følger `<meta name="theme-color">` den MALTE bakgrunnen i stedet for et
hardkodet hex, ellers ville en tonet app fått en status-bar i en annen farge enn
seg selv. Veien om et lerret er ikke omstendelighet: er flata tonet,
serialiserer `getComputedStyle().backgroundColor` den i sitt eget fargerom, og
status-baren leses av operativsystemet og ikke av CSS-motoren.

---

## 2026-09-19 — v7.9.8: «Om Lende» — fem påstander til, og to foreldede notater

Runde to av gjennomgangen av «Om Lende», nå utenfor «Nord er nord». Fire
påstander var faktisk gale. Stjernene ble oppgitt å stemme «til under ett
buesekund» mot en uavhengig implementasjon — det finnes ingen slik
sammenlikning i repoet; bare planetene og soltidene er ankret mot en fasit,
mens presesjonstesten er ankret i geometri. BRouter sto som «den ene funksjonen
i appen som spør en tredjepart», og det er usant i begge lesninger: Overpass,
Kartverket, SNL, Wikipedia, GBIF og NOAA spørres direkte, og et langtrykk sender
allerede koordinater ut av enheten — en personvern-påstand skal ikke være for
raus. «Hele kartet er vektor» hoppet over relieffet, som er en PNG. Og
globe-kulepunktet krediterte NASA og USGS alene, mens sola, Mars og Saturn
kommer fra Solar System Scope under CC BY 4.0, altså et vilkår. I tillegg er én
setning skrevet om fordi den forklarte vårt eget valg ved å si hva andre apper
utelukker, og 3D-knappen står ikke bare ved startpunktet — stifinneren viser den
i begge ender.

To notater i CLAUDE.md var dessuten utdaterte, og begge pekte motsatt vei av
koden: himmelkompasset snudde om etter v6.1.0 slik at skiva dreier og markøren
står stille, og sola fikk en tekstur i v6.5.7. «Om Lende» hadde rett i begge; det
var dokumentasjonen som lå etter.

---

## 2026-09-19 — v7.9.7: «Om Lende» — to gale tall, én foreldet påstand og fire som skrøt

Teksten om «Nord er nord» i «Om appen» hadde to tall som var gale nettopp i Finnmark, som er stedet avsnittene rundt bruker som eksempel: konvergensen over et 16 × 16 km-ark sto som «under 0,4°» (målt 0,427° i Vardø, 0,412° i Kirkenes) og punktskalaens spredning fra hjørne til hjørne som «under 0,04 %» (målt 0,0416 %). Begge er nå oppgitt med en margin som holder overalt, og begge har en kommentar i kildefila med målingen, så neste runde ikke strammer dem tilbake på slump. Påstanden om at «linjalen og målestokk-streken» deler på punktskalaen ble foreldet av v7.9.6 og underslo det vi faktisk gjør — fra og med den versjonen deler ALT som rapporterer en lengde, og lista nevner nå stifinneren, runden, GPX-filene, høydeprofilene, nærhetsvarselet, stinett-analysen, chatten og MCP-verktøyene.

Resten er tonen. Fire steder hevdet eller antydet teksten at Lende er bedre enn andre kartapper, og det skal den ikke: «ikke fordi de har løst noe» var en nedsettelse av et valg som faktisk ER en løsning, «må regne på nytt for hver piksel» var en overdrivelse (faktoren endrer seg underveis langs strekket, ikke per piksel), «Lende gir deg papirkartets geometri uten papirkartets skjevhet» var ren skryt der sannheten er et bytte — papiret trykkes med rutenettets nord opp fordi rutelinjene da er parallelle med arkkanten, og Lende har råd til å la det gå fordi den ikke tegner noe rutenett — og «De fleste turkart lever med det. Lende gjør ikke det» hadde samme form. Avsnittet «Det gjør dem ikke ute av stand til å måle» står uendret; det var riktig fra før.

---

## 2026-09-19 — v7.9.6: Rute, stinett, spor og MCP-verktøy svarer i bakkemeter

v7.9.5 rettet linjalen og målestokken; dette er resten av flaten, og den var større enn de tre postene som sto igjen. Regelen som avgjør hver enkelt endring er den samme overalt: en avstand som RAPPORTERES deles på punktskalaen, en avstand som SAMMENLIKNES MOT GEOMETRIEN gjør det ikke. `route()` er grafens eneste rapporteringsgrense, så det er det eneste stedet k slår inn i ruteren — kantvektene, `snapM`, `gapBridgeM`, `gapObstacleMinM`, `maksHullM` og `minOmveiM` blir stående i rutemeter, fordi de måles mot koordinater som er i rutemeter, og en terskel i bakkemeter mot en geometri i rutemeter er to enheter i samme ulikhet. Rutevalget er per konstruksjon urørt: k er én konstant over arket, og en konstant faktor på alle kandidater endrer ikke hvilken som er minst. `coordinates` er av samme grunn urørt — den som tegner dem eller slår opp i DEM-et trenger rutemeter.

Omregnet er derfor rutelengde og rutekostnad, høydeprofilenes avstandsakse (høydene er loddrette og rører k ikke, så stigningen i prosent blir marginalt brattere — og riktigere, for nevneren var for stor), GPS-sporenes lengde, nærhetsvarselets avlesning, stinett-analysens sti- og koblermeter, tetthet og turlengder, og bruddiagnosens hull og omvei. Forholdstallet mellom hull og omvei regnes fortsatt av de urørte rutemeterne: k stryker mot k, og et hull i bakkemeter ved siden av en omvei i rutemeter er et forholdstall som lyver.

MCP-verktøyene var prioriteten, for de er det som brukes til å teste og feilsøke Lende, og et svar derfra som ikke stemmer med linjalen i appen er verre enn intet svar. Begge flatene er koblet opp — stdio-serveren (`mcp/server.js`) og remote-Workeren (`cloudflare/mcp-worker`) — så `planlegg_rute`, `planlegg_rundtur`, `berik_rute`, `tegn_rute_svg`, `turrapport_svg`, `analyser_stinett`, `finn_stinett_brudd` og `hoydeprofil` svarer identisk og likt med appen. Der arket kan byttes under en åpen økt (Stifinneren, nærhetsvarselet) sendes k inn som en GETTER og ikke som en verdi, og Stifinnerens graf-cache har k i nøkkelen, slik at en flis-forfremmelse ikke serverer forrige senters omregning.

---

## 2026-09-19 — v7.9.5: Linjalen og målestokken måler bakkemeter, ikke rutemeter

Lende projiserer hele landet i UTM-sone 32, og en rutemeter der er ikke en bakkemeter: faktoren er 0,9996 på sentralmeridianen og vokser utover — 0,03 % for lav i Oslo, 0,14 % for høy i Tromsø, 0,77 % for høy i Vardø. Linjalen (`useMaaling`) og målestokk-streken (`beregnMaalestokk`) regnet begge i rutemeter og leste derfor 38 meter for mye på en femkilometer i Finnmark, mens Stifinneren, Runde og høydeprofilene bruker haversine på WGS84 og hele tida har vært riktige — to verktøy på samme ark svarte altså ulikt. `punktSkala(lat, lon)` i `utm.js` måler faktoren gjennom vår egen projeksjon i stedet for å skrive av en formel, på samme måte som nordavviket, og `bakkeMeter`/`bakkeAreal` deler den ut igjen (arealet på k², ikke på k). Koordinatrommet er urørt — arket deler rutenett med DEM-rasteret fra Kartverket — så det er bare tallene brukeren leser som er regnet om. Avsnittet om Web Mercator i «Nord er nord» er samtidig skrevet om: påstanden om at slike kart ikke kan måle var feil, og er byttet med den ærlige forskjellen, at faktoren der endrer seg 0,35 % over et 8 km-ark i Finnmark mot UTM32s 0,02 %, som er grunnen til at ett tall per ark holder her. Nærhetsvarselet, GPX-lengden og høydeprofilene leser fortsatt rutemeter; de rører rute-pipelinen og MCP-verktøyene og står igjen som egen leveranse.

---

## 2026-09-19 — v7.9.4: To sidefunn gjøres om til målinger

Hamningberg-undersøkelsen la igjen to observasjoner ingen kunne handle på, og
denne leveransen gjør begge om til noe som kan måles. Ingen kode i bunten er
rørt — dette er to scripts og en workflow.

Det første er `NHM_DTM_25832`, som svarer `ServiceExceptionReport` i
Øst-Finnmark. En retting følger med: kostnaden er ikke fire sekunders
hedge-forsinkelse, slik det først ble antatt. `hedgedWCSDtm` starter
fallbacken enten på timeren eller UMIDDELBART når primæren avviser, og en
ServiceException avvises raskt — `fetchWCSDtm` sjekker content-type rett etter
hodene og kaster der, altså før `onForsteByte` rekker å avlyse hedgen. Prisen
er én bortkastet round-trip. Det som faktisk koster er at redundansen er borte:
der primæren er død, er 25833 eneste kilde for alle tre DEM-hentingene et
kystkart gjør, og faller den ut et øyeblikk er neste steg `buildSyntheticDEM` —
som alltid ligger over 0,5 m, og dermed gir `coastal = false` og et kystark uten
hav. Nøyaktig symptomet som ble meldt. `scripts/probe-dem-ost.mjs`
(`npm run probe:demost`) spør begge endepunktene direkte på elleve steder fra
Bergen til Vardø, med Vestlandet som kontroll, og legger ut en BRAKETT: østligste
sted som virker, vestligste som nekter. To punkter er ikke en grense, og
CLAUDE.md er tydelig på at `WCS_ENDPOINTS` ikke endres på antakelse. Proben
måler også den bortkastede round-trippen, så kostnadstallet slutter å være et
resonnement.

Det andre er Sjøkart-WFS, som rapporterte null features overalt — også i
Henningsvær. Det funnet var for tynt til å handle på, og grunnen var en luke i
proben og ikke i koden: steg 6 i `probe-sjo.mjs` filtrerte på `v?.features`,
mens `fetchSjokart` gir kategoriene som rene arrays. Filteret traff altså aldri
noe, uansett hva serveren svarte, og «ingen kategorier» betydde ingenting. Tre
av nøklene er dessuten arrays uten å være kategorier og måtte ut. Verre var at
steget bare TALTE: fetcheren samler allerede `fetchErrors` med `kind` per
endepunkt og typename, `debugSamples` med de første bytene av det serveren
faktisk sendte, og `trunkert` der COUNT-taket kuttet — og alt ble kastet. Det er
i de feltene forskjellen står mellom utdaterte typenames, snudd
bbox-akserekkefølge og manglende dekning. Neste kjøring blir dermed en måling i
stedet for en observasjon.

---

## 2026-09-19 — v7.9.3: Kyst-gaten kan leses av fra telefonen

Målingen fra v7.9.2 svarte: byggepipelinen lager sjø for Hamningberg. Gaten
passerer i CI (−0,22 m laveste celle, 61 % av arket på eller under havnivå,
59 `natural=coastline`), `seaFromDem` gir én sjøflate på hver eneste terskel
fra 0,25 til 10 m, og et headless bygg legger `data-src="dem-sea"` i arket på
alle tre kontrollstedene. Arket på telefonen mistet altså havet på enheten —
et WCS- eller Overpass-glipp som gjorde `coastal` usann for det ene bygget.

Det tok en full CI-runde å finne ut, og det skulle det ikke ha gjort.
`meta.coastal` har ligget i hvert eneste ark hele tida, men vises ingen
steder, og den bærer uansett bare KONKLUSJONEN. Gaten er to uavhengige
halvdeler — havflate-piksler i DEM-en OG saltvann i OSM — og et kystark uten
sjø ser nøyaktig likt ut uansett hvilken av dem som sa nei. Utvikler-fanen har
nå raden «Kyst-gate», som sier begge deler: konklusjonen, om DEM-en fant
havflate og hvor lavt den faktisk kom, om OSM ble spurt om saltvann og hva den
svarte, og om probe-DEM-et var syntetisk — for da har WCS feilet, og resten av
raden er oppdiktet.

`minM` er tallet som gjør raden verdt å ha. Terskelen er 0,50 m, og en DEM som
bommer med to centimeter er en helt annen sak enn en som ligger tretti meter
over; boolsken alene skiller dem ikke. Den koster et fullt sveip over
probe-DEM-et der den gamle kortsluttet på første treff — én gang per bygg, på
~271 000 celler, altså under et millisekund. `saltvann` blir stående null når
DEM-halvdelen kortslutter: vi spurte aldri, og «nei» ville vært en påstand vi
ikke har dekning for. Regelen bor i `kystSignalFraDem`, som er ren og testet.

Feltet må inn i hvitelisten i `metaFromSvgMeta` for å overleve fram til fanen
— den har strippet fem felter før dette — så det står der, med en egen
regresjonstest ved siden av den for `turruteStatus`.

---

## 2026-09-19 — v7.9.2: En måling for kystark uten sjø

Hamningberg på Varangerhalvøya tegnes uten hav: terreng, relieff og
høydekurver er riktige og stopper der kysten skal være, men det som skal være
Barentshavet er kremgul åpen mark helt ut til arkkanten. Det peker på ett
sted. Sjøen males av DEM-sjøen, og den er gatet i createMapFlow på
`coastal = hasNearSeaLevelPixels(probeDem) && saltvann`; er den usann, settes
`skipDemSea` og ingenting annet tar over — Sjøkart-WFS spørres aldri, og åpent
hav finnes ikke som flate i OSM, bare som `natural=coastline`-LINJE. Så
nøyaktig én av de to halvdelene har svart nei, og fra en sandkasse der
Kartverkets WCS, Overpass og Sjøkart-WFS alle er sperret kan vi ikke vite
hvilken.

`npm run probe:sjo` (workflow «Probe — hvorfor får et kystark ingen sjø?»)
stiller spørsmålet der svaret finnes. Den måler begge halvdelene hver for seg,
per sted, gjennom appens egne fetchere — ikke gjennom en kopi av regelen — og
den svarer ikke bare ja/nei. Histogrammet «kumulativt under terskel» skiller
de to måtene et hav kan forsvinne på: står ≤0.5 m på null mens ≤2 m er stort,
ligger havflaten i DEM-et over gatens terskel og sjøen er på feil høyde;
er hele den lave enden null mens noData henger sammen med bbox-kanten, leverer
WCS-en hull der havet er — og da kan ikke `findSeaConnectedVoids` redde det
heller, for den sås bare av celler under samme terskel. Terskel-sveipen viser
hvilken verdi som HADDE funnet havet, endepunktene måles hver for seg i
tilfelle de to DTM-ene er uenige, og Henningsvær og Kirkenes er med som
kystark vi vet tegner sjø: «ingen celle ≤ 0.5 m» betyr noe helt annet hvis det
også gjelder et ark som virker. `WCS_ENDPOINTS` er eksportert for at proben
skal kunne spørre hvert endepunkt for seg. Ingenting i kart-pipelinen er
endret.

---

## 2026-09-18 — v7.9.1: Full OSM-detalj, og bygg som står rett vei

Kartet har forenklet flategeometrien fra OSM siden starten, og hver gang
spørsmålet har kommet opp har svaret vært mindre forenkling — v8.9.30 senket
bygnings-toleransen fordi DP 3,0 kollapset hjørnene på små rektangler, v11.0.47
bandt vegetasjonen til bakke-meter fordi en toleranse som vokste med arket
blobbet grensene mens konturene holdt seg skarpe. Nå er kostnaden målt i stedet
for antatt: full OSM-detalj i vann, myr, skog, eng, aker, åpen, bygning,
kirkegård og bekk er 2–17 % flere hjørner, altså 1–4 KB på et 3 km-ark, mot
høydekurvenes 50,9 % av det samme arket. Forenklingen er derfor av for alle
flatene og for bekken. Linjene beholder sin: en kraftlinje er nesten rette
spenn mellom master og var 232 KB i Oslo uten. Minstearealet står urørt — å
droppe hele flater som uansett ikke er synlige i 1:10 000 er den legitime
perf-leveren, mens forenklingen gjorde de synlige tingene feil.

Bygg under 500 m² ble tegnet som et fast, akse-justert 13 × 13 m kvadrat på
centroiden. Terskelen høres liten ut, men et vanlig hus er 100–200 m² og ei
hytte 32–100, så i praksis gjaldt det hver eneste frittliggende bygning i
marka: retning, proporsjon og innbyrdes størrelse ble kastet, og et langt naust
langs stranda så ut som en firkantet hytte som så ut som en garasje. Symbolet er
nå bygningens eget rektangel — egen retning, egne mål — med et gulv på 10 m
(7 m for uthus) på hver side. Normaliseringen er beholdt med vilje: ei hytte på
32 m² er 0,57 mm i 1:10 000 og maskeres av en sti som går forbi, og kvadratet
var bevisst overdimensjonert for lesbarhet. Forskjellen er at gulvet bare
løfter det som er for lite, mens alt som er stort nok tegnes som det står.
Retningen finnes ved minste omsluttende areal og ikke ved lengste kant, fordi
et bygg med utbygg har sin lengste enkeltkant på skrå av huskroppen. Tett
bebyggelse (ISOM 522) er ikke rørt — dette gjelder de spredte byggene.

---

## 2026-09-18 — v7.9.0: N50-elveflater — 1 239 km² elv OSM bare har sporadisk

Kartverkets N50 Arealdekke bærer 21 313 elveflater, og de er nå bakt til
statiske fliser i `public/data/n50-vann/` med sitt eget manifest. Elveløp bredere
enn en strek er det OSM er tynnest på i norsk utmark, og det er samtidig det en
fisker og en som skal krysse trenger å se formen på. Prisen er målt og lav: 3,9
MB på disk (3,5 gzip), 185 fliser, største flis 71 KB — mot 2,4 MB for den
største areal-flisen. Innsjøene er BEVISST utelatt fra baken selv om de har fått
plass i formatet: de ville tatt 89 % av kostnaden uten å gi ny informasjon, siden
NVE live allerede ER N50-geometrien.

Den ene regelen i `vannMerge` som sto som absolutt måtte snus. «Elveflater
beholdes ALLTID» var regresjons-vakten fra v5.18.3 — uten den forsvant
Drammenselva så snart NVE svarte. Men regelen var egentlig den samme som alt
annet i fila: en kilde er autoritativ for DET DEN LEVERER, og NVE leverer ingen
elver. N50 gjør det, så der gjelder nå samme per-flate-dekningstest som for
innsjøene. Elveringene holdes atskilt fra innsjøringene, ellers ville en elv
drept innsjøen ved sitt eget utløp. Bekke- og elvelinjene fra OSM står urørt.

Baken har dermed to grupper med hver sin katalog, og en kjøring kan ikke blande
dem — manifestet er klientens cache-nøkkel, så en felles katalog ville sendt hver
bruker ut i 117 MB nedlasting hver gang vannet ble bakt. Samme skille avdekket en
landmine på klientsiden: manifest-løftet i `n50ArealFetcher` var én modul-global
slot, så den andre katalogen ville fått den førstes flisliste tilbake, uten å
kaste og med et symptom som ser ut som manglende data. Den er nøklet på
`basePath` nå, og testen er verifisert i begge retninger.

---

## 2026-09-18 — v7.8.39: Saturns ringer var usynlige — en enhetsfeil i shaderen

Ringene rundt Saturn-globen har aldri vært synlige, og årsaken var verken geometrien, orienteringen eller materialet — de var alle riktige, og `harRinger` sto sann hele veien. Fragmentshaderen sammenliknet avstanden fra sentrum, som er i scene-enheter (rundt 1 500–2 800 med den radien 3D-scenen bygger globen med), mot innerkant og ytterkant oppgitt i planetradier (1,24 og 2,27). Det gjorde den normaliserte radien rundt 1 471 i stedet for mellom 0 og 1, ytterkanten av tetthets-rampa slo inn i hvert eneste fragment, og alfa ble null overalt. Symptomet er identisk med feilen som ble rettet i v6.5.4 — Saturn uten ringer — men årsaken er en helt annen, og den forrige fiksen var riktig. Planetradien er nå en uniform shaderen deler på. To tester dekker det: at geometriens radier delt på den lander nøyaktig på tallene shaderen sammenlikner dem med, og at linja som regner radien faktisk nevner uniformen — uten den siste halvdelen er testen grønn også når normaliseringen fjernes igjen. I «Om Lende» sto det dessuten at nordlysvarselet er det ene laget som ikke pakkes med i en offline-fil; værvarselet pakkes heller ikke, og teksten sier nå at begge trenger dekning der og da. Samme leveranse bærer målingene bak N50-vann-spørsmålet i `docs/VANN_VURDERING.md`, uten å røre kartet: `scripts/probe-n50-vann.mjs` (workflow `probe-n50-vann.yml`) måler i CI hvor NVE-innsjøen ligger mot rå N50 og mot DTM-ens flate innsjøspeil, om N50-vannet deler hjørner med myr- og skogflatene i samme leveranse, hva Innsjø og Elv koster pakket i appens eget flis-format per toleranse, og hva mer detalj i OSM-lagene koster i byte per hjørne på et ekte ark. Areal-baken har fått måle-typene `innsjo` og `elv`, som bare godtas sammen med «bare mål» — vann skal måles, ikke bakes, før tallene er lest.

---

## 2026-09-18 — v7.8.38: Underlag for Stifinner og Runde — sti eller skogsveg

Stifinneren og Runde har fått en preferanse i Preferanser-fana: skal ruter foretrekke sti eller skogsveg og småveg — vegen i marka, som er det de fleste vil ha under seg på terreng- eller stisykkel. Valget kan skjerpes til et strengt krav, og en egen skyv setter hvor nær start, mål og hvert vendepunkt preferansen slutter å gjelde. Modellen er en kostnad og aldri et forbud: Dijkstra er hukommelsesløs, så «maks så og så langt på feil underlag» kan ikke uttrykkes som en kantvekt, men straffen er proporsjonal med lengden, og det gir nøyaktig den slakken som trengs der sti og skogsveg går på kryss og tvers — korte forbindelsesstumper overlever, en halv kilometer omvei gjør det ikke. Et ekte forbud ville i stedet gitt «fant ingen rute». Valget er én singleton, så Lende-chatten og MCP-serveren ruter etter det samme: chatten kan settes til sykkelrute med ett spørsmål, MCP-verktøyene har fått underlags-parametre, og begge svarer med hvor mye av ruta som faktisk ble det ønskede underlaget i stedet for å love at kravet ble oppfylt. Standarden er uendret — sti uten krav gir bit for bit den samme grafen som før.

---

## 2026-09-18 — v7.8.37: Skogsvegen er sitt eget lag, sin egen slider og sin egen strek

Vegen i marka — skogsbilveg, traktorveg og OSM `highway=track`, ISOM 504 — lå
til nå i samme lag og samme strek-gruppe som småvegen (503), og tegnet som en
0,1 mm sort strek uten casing. Det er nøyaktig samme vekt som den stiplede
stien (505), men uten stiens lyse underlinje, så vegen leste SVAKERE enn stien
den skulle skille seg fra. Den er nå heltrukken 0,16 mm med en 0,30 mm lys
casing under: forskjellen mot sti er både rytme og vekt, og mot småveg er den
fargen — 503 har oransje fyll, 504 har ingen. Laget heter «Skogsveg» og står
rett under «Småveg» i Detaljer; strek-slideren heter det samme og står i Stil →
Strek, mellom «Stier» og «Småveg». Slidernavnene «Liten vei» og «Stor vei» er
samtidig rettet til lag-katalogens ord, «Småveg» og «Storveg», så bryteren og
skyven heter det samme. Bommen (526) er som før sitt eget lag og filtrerer
ingenting bort: en bomma veg tegnes som før. Samtidig er sti-stigen gjort
monoton i de fire temaene som setter den: 506 «uklar» var TETTERE enn 505
«godt løp» ([0.1, 0.1] mot [0.12, 0.11]), altså leste den utydelige stien
fastere enn den gode. Nå krymper streken og vokser lufta hele veien ned —
505 [0.12, 0.09], 506 [0.09, 0.14], 507 uendret [0.06, 0.2] — innenfor de
invariantene testene alt håndhever.

---

## 2026-09-18 — v7.8.36: «Om appen» sa feil om vegetasjon og kilder, og rute-GPX-en manglet ODbL

Tre linjer i «Om appen» beskrev en app som ikke finnes lenger. Den verste var
vegetasjonen: «klassifiseres fra canopy-høyden (DOM − DTM) … ut av selve
trehøyden». `canopyHeight.js` ble slettet i v2.3.0 med begrunnelsen «ga aldri
synlig skog-nyanse», og vegetasjonen har siden kommet fra N50 Arealdekke-baken
pluss OSM. Den andre var kildelinja for stier og veier, som bare nevnte
OpenStreetMap — Turrutebasen kom inn i v5.0.2 og N50 Samferdsel-baken like
etter, nettopp fordi OSM er tynt i norsk utmark, og en bruker som lurer på hvor
den prikkete stien kommer fra fikk feil svar. Den tredje var «ingen egen
server»: appen har ingen konto og ingen database, men ruteberegningen sender
faktisk punktene til brouter.de, og en Cloudflare-Worker står foran NVE,
Kulturminnesøk og MET. Det står nå som det er.

BRouter er dessuten lagt til i lisenslista, på linje med Yr-ikonene og
HYG-katalogen: MIT-lisensiert programvare, drevet på donasjoner. Selve
programvaren har vi ingen distribusjonsplikt for — vi kjører den ikke og sender
den ikke videre — men det RUTEN er laget av, er OSM-data, og der er ODbL en ekte
forpliktelse. Den er oppfylt på skjermen (bunnlinja i Ruteplanleggeren og «Om
appen»), men ikke i fila som forlater appen: `buildRouteGpx` skrev bare `<name>`
og `<time>`. En planlagt rute er et avledet verk som lastes inn i en klokke og
sendes videre til turkameraten, så den bærer nå `<copyright author="OpenStreetMap
contributors">` med ODbL-lenka. `buildGpx` — brukerens eget GPS-spor — får den
IKKE: det er en egen måling, og det er ingenting å attribuere. Elementet må stå
mellom `<name>` og `<time>`, for GPX 1.1 sin `metadataType` er en `xsd:sequence`,
og en test holder både rekkefølgen og skillet mellom de to funksjonene på plass.

---

## 2026-09-18 — v7.8.35: Lag-tall i Detaljer, lang-trykk på kompasset, og demoene i Preferanser

Detaljer-fana var en liste med førti brytere og ingen tall. Slo man av
«Holdeplass» og ingenting endret seg på kartet, var det to helt ulike ting som
så identiske ut: laget er tomt her, eller bryteren virker ikke. Kulturminner,
arkeologiske kulturminner og vannmålestasjoner har hatt et tall siden v4.8.6 —
de hentes live, så antallet fantes allerede på klienten. De øvrige lagene bakes
inn i arket, og der lå tallet i byggerens `counts` og ble kastet. Nå står det
bak hver bryter, og det svarer samtidig på spørsmålet man egentlig har på et
ukjent ark: hva ER det her?

Tallet er BYGGERENS og ikke DOM-ens, og det er ikke en smakssak. En telling av
elementer i den ferdige SVG-en er feil i to retninger samtidig: geometri
bucketes per stil × rutenett-celle, så tjue stier i samme celle er ETT element,
og linjer tegnes to ganger — en base-strek pluss en `.overlay`. Å telle
`M`-kommandoer i `d` løser den første og ikke den andre, og for en flate med
øy-hull teller den hvert hull som et objekt. Byggeren, derimot, VET hvor mange
features den klassifiserte. Tallene bakes i `data-meta`, altså i arket selv, så
de følger med en delt `.lendekart`-fil og et kart som åpnes offline.

Høydekurver, stupkanter og DEM-sjøen er DEM-derivert og finnes ikke i `counts`
i det hele tatt; uten et eksplisitt bidrag ville et høyfjellsark meldt
«Høydekurver (0)» med tusen kurver på skjermen. Veinummer og sjønavn er ren
tekst og har ingen ISOM-kode, og stedsnavn-nodene måtte deles i sine tre
viktighets-lag der delingen faktisk skjer — `counts.place` teller dem før de er
fordelt, og ett samlet tall på tre brytere ville vært feil på alle tre.

Tre utfall, tre tegn, og konvensjonen er kulturminne-lagets fra v4.8.6: «(N)»,
«(0)» for sett-etter-og-fant-ingenting, og «(–)» for vet-ikke. Den siste er
svaret på et kart bygget før tellingen fantes, og fana sier da hva tegnet betyr
i stedet for å gjenta det førti ganger uten forklaring. Bygg kartet om, og
tallene kommer.

Åtte lag bærer bevisst INGEN teller, etter en gjennomgang av den første
utgaven: sti, høydekurver og navn er på hvert eneste ark i tusener, så «Sti
(417)» svarer ikke på et spørsmål noen har — og tre firesifrede tall øverst i
lista trekker øyet vekk fra de lagene tallet faktisk betyr noe for
(holdeplasser, kirker, bommer, broer). Veinummer, GPS-spor og de tre
stedsnavn-nivåene er tekst-overlegg man slår på for uttrykket, ikke for
innholdet. Tallene finnes fortsatt i `meta.lagTellinger` — det er visningen som
utelater dem, så et lag kan få tallet tilbake med én linje og uten at et enkelt
kart må bygges om.

Kompassnåla har samtidig fått lang-trykk, som gjør DET MOTSATTE av et vanlig
trykk: står standarden på «bare roter», zoomer holdet ut i tillegg, og står den
på «roter og zoom ut», roterer holdet bare. Den andre oppførselen var ellers
fire trykk unna — åpne skuffa, finn Preferanser, vipp bryteren, tilbake — og
holdet er snarveien til den uten å endre innstillingen. Knappen vet ikke hva de
to oppførslene ER; den sier bare om trykket var det vanlige eller det motsatte,
så regelen bor der innstillingen bor og kan ikke komme i utakt med den. En gul
ring fyller seg over hold-terskelen, samme grep som FAB-ankeret, for uten den er
holdet en gest ingen kan finne. Fordi knappen nå er peker-drevet, måtte Enter,
mellomrom og Meny-tasten legges inn for hånd (SC 2.1.1) — samme luke
FabCluster lukket i v6.5.48.

Preferanse-fana har fått en «Demo i 3D»-seksjon nederst, og alle bryterne har
nå SAMME form. Vær-demoen og nordlys-demoen er flyttet dit fra Utvikler-fana —
samme begrunnelse som himmel-tvangen fikk: begge finnes for å PRØVE noe man
ellers må vente på (været er det været er, og et synlig nordlys over Sør-Norge
er noen netter i året), men Utvikler-fana er `userOnly` og altså skjult på
demokartet, som er det ene kartet en fersk bruker har. Alle tre kom med
Utvikler-fanas form: en full-bredde flate med «… : PÅ» i etiketten og en
forklaring som bare sto når den var på. I en liste med vippebrytere leses det
som noe annet enn det er, og en tekst man først ser ETTER at man har trykket,
kan ikke leses før man bestemmer seg. Radene er nå én komponent
(`PrefBryterRad`), så «samme utforming» er strukturelt framfor en konvensjon
man må huske, og forklaringen står alltid. De tre localStorage-flaggene delte
seks identiske linjer hver; de bor nå i `useDemoFlagg`, som cacher refen per
nøkkel slik at to kallsteder ikke kan sprike. Nøklene er uendret, så et valg
gjort før flyttinga står.

ISO-kode-til-lag-tabellen er samtidig flyttet fra `mapBuilder.categoryFor` til
`mapLayerCatalog.js`, der `LAYERS` bor. Kommentaren over `LAYERS` sa
«lag-kategorier som matcher mapBuilder.js sin categoryFor()», og «matcher» er
nettopp den formen på gjeld den fila finnes for å unngå.

---

## 2026-09-18 — v7.8.34: Kompasset roterer bare, og Preferanser er fana for det som gjelder deg

Kompassnåla nede til høyre het «Vend kartet mot nord», men handleren bak den
gjorde tre ting: den vred arket mot nord, zoomet ut til hele arket og satte
tekstskalaen tilbake. Den som bare hadde mistet retningen mens de leste et
nærbilde, mistet nærbildet også — og det er ikke noe en etikett kan advare om,
for det er to handlinger på samme piksel. Standarden er nå rotasjonen alene:
`rotateTo` vrir rundt viewport-senter og lar skala og forskyvning stå, så det
man leste blir stående på skjermen mens det retter seg opp. Zoom-ut er beholdt
som et VALG, fordi det var oppførselen til nå og noen brukte den som en
«tilbake til hele arket»-knapp, men det er av som standard.

Bryteren måtte bo et sted, og det stedet fantes ikke. Skuffa har bare vært
innstillinger siden v6.6.0, men fanene etter den delingen er alle ARK-faner:
Detaljer velger lagene, Stil uttrykket, Format neste kart, Eksport utgangen.
Det som gjelder DEG og ikke arket hadde ingen adresse og endte der det
tilfeldigvis var plass — «Åpne i ny nettleser» i hovedmenyen sammen med
tekststørrelsen, «Vis fulle navn» og «Navnetetthet» i en fane om formatet på
neste kart, og «Tvungne himmellegemer i 3D» bak Utvikler-fana, som er skjult på
demokartet og altså på det ene kartet en fersk bruker har. Alle fire er samlet i
en ny FØRSTE fane, «Preferanser», sammen med kompass-zoomen. Den er et hakk
grovere enn de fire andre og bryter derfor ikke skuffas grovest-først-rekkefølge
— den fortsetter den. Standard-fana er likevel fortsatt Detaljer: man åpner
skuffa for å gjøre noe med kartet man ser på, ikke for å sette valg man setter
én gang.

`rotateTo` fikk samtidig en `animer`-opsjon, og den er opt-in med vilje.
`panTo` og `reset()` animerer selv fordi de alltid er ett hopp, men `rotateTo`
kalles også per `input`-event mens en finger drar desktop-rotasjons-slideren, og
en 200 ms transition som settes på nytt for hver verdi fingeren passerer ville
lagt kartet ett steg bak håndtaket hele veien. Den som gjør ETT sprang —
kompassnåla, dobbeltklikk på retningsrosa — ber om animasjonen.

---

## 2026-09-16 — v7.8.33: Chromet over kartet har et tak i liggende

Tekstskalaen er en LESE-innstilling, men den samme verdien zoomer også chromet
som ligger oppå kartet — hamburgeren, kartnavn-pilla, søket, snarvei-raden,
linjalen, kompasset og hver chip. I portrett er det riktig. I liggende er det
samme regnestykket en helt annen pris: skjermen er ~411 px høy, og ved 200 %
tok topprada og snarvei-raden til sammen 216 px av den, over halve kartet før
noe ark var åpnet. `useUiTextScale` har derfor en ny verdi, `overleggSkala`,
som er brukerens egen skala klemt til 1,25 i liggende — et av hakkene i
A-knappen, altså en stasjon brukeren kjenner, og ikke et tall vi fant på. Den
er det `--ui-skala` speiles fra, siden den variabelen bare mater
overlay-slottene (`--ovl-top`, `--ovl-nav`, snarvei-pillas max-høyde): speilet
vi brukerens skala dit, ville slottene reservert 200 %-høyde til et chrome på
125 % og raden hengt i lufta. Taket gjelder BARE overlegget. Skuffene,
hovedmenyen, «Om Lende», søkelista og punkt-arket beholder brukerens egen
skala — der er hele poenget med innstillingen at teksten blir større, og de
flatene har sin egen rulling. Røyk-sjekken for liggende måler derfor begge
halvdelene: knappenes rendrede høyde og `--ovl-top` mot taket, og
måle-skuffas `zoom` mot brukerens 200 %. Bare den ene ville vært grønn for en
«fiks» som i praksis skrudde tekststørrelsen av i liggende.

---

## 2026-09-16 — v7.8.32: Appen heter Lende

Appnavnet var «Så i lende» overalt — i hovedmenyen, i PWA-manifestet (altså på
skrivebordsikonet), i fanetittelen, i iOS-hjemskjermnavnet, i kolofonen på hvert
eksporterte ark og i chat-assistentens systemprompt. Appen heter Lende.
Uttrykket lever videre der det hører hjemme: «Navnet»-seksjonen i «Om Lende»
leder nå med ordet LENDE — terreng, landstrekning, beslektet med norrønt
*lendi* — og forteller så at det lever videre i «så i lende», *så langt øyet
rekker*. Vi kan fortsatt si «så i lende»; det er bare ikke det appen heter.

Og i liggende format er punkt-arkets detalj-inset borte. Gaten var «kun når
skuffa er maksimert» — den finnes for at man ikke skal se samme utsnitt og
krysshår dobbelt, kartet bak og minikartet oppå — men i liggende er maksimert
den ENESTE stillingen (v7.8.31), så «kun maksimert» betyr «alltid». Et
kvadratisk minikart på 90 % av bredden i en skuff som har 355 px å gi er
nettopp den dobbelt-visningen, uten en stilling å vike til.

---

## 2026-09-16 — v7.8.31: Liggende format er en egen layout

Lende ble testet på tvers for første gang, og i liggende er det HØYDEN som er
knapp — motsatt av alt appen er bygget for. Fire ting følger av det.
Regelen har ÉN definisjon, `useLiggende.js`, og den bor i JS fordi flere enn CSS
må kjenne den: `(orientation: landscape) and (max-height: 600px)`, der høyden
bærer regelen — en stor skjerm er også «landscape», men har ingen av problemene.
Flagget speiles til `data-liggende` på rota, så CSS gater på `:root[data-liggende]`.
Skuffene har ÉN stilling, maksimert: `useDraggableDrawer` får ett snap-punkt,
og `enTilstand` ber hvert skall skjule dra-håndtaket — en affordanse som ikke
gjør noe er en affordanse som lyver, og den koster 24 av 411 piksler. Merk at
`isMinimized` og `isMaximized` måtte bli COMPUTEDS: med en dra-vei på null ville
`snapTo` lest 0 som «minimert» og slått av kroppen i skuffa. Snarvei-raden står
på én rad uansett tekststørrelse — kolonnetallet ER antallet snarveier, og det
som gir etter er cellene (`passSkala`, ren og enhetstestet) — mens knott-boksene
deler linja med etikett, skyv, verdi og tannhjul på samme linje, gjort med et
gitter med navngitte områder framfor en andre mal. Hovedmenyen har alle valgene
sine i behold, men meta-linjene («11 lagrede · sist Galdhøpiggen, Lom i dag») er
skjult i liggende, med GPS-ens «Finner posisjonen din …» unntatt fordi den er
SVARET på trykket man nettopp gjorde; kildelista nederst er fjernet helt.
To ting til, som ikke er liggende-spesifikke: plassholderen for hamburgeren sto
på faste 44 px mens knappen den holder plass til er 40 px × tekstskalaen, så ved
150 % og oppover la X-en seg oppå «Så i lende» — den er nå `2.75em` og følger
knappen. Og «Åpne i ny nettleser» brøt over to linjer ved 200 % mens det var god
plass under: etiketten beholder nå sin egen bredde og bryteren legger seg under
i stedet.

---

## 2026-09-16 — v7.8.30: Naboflisenes navn viker for snarvei-raden

Spøkelsesflisene beholder navnene sine — en nybygd naboflis skal vise stedsnavn
med én gang — men de holdes bevisst utenfor søkeindeksen, og indeksen er hele
inngangen til navne-budsjettet. Regelen «naboflisene har ingen navn-LOD» var
derfor sann i to betydninger der bare den ene var ment: de skal ikke ta plass i
budsjettet, men de skal vike for et overlegg som ligger oppå dem. På et
mosaikk-ark leste naboflisens navn tvers gjennom snarvei-raden, meldt fra felt
med et brenavn ved Illåbrean.

De hører hjemme i den enkle hindrings-veien, sammen med høydetallene og
punkt-symbolene, og av samme grunn: uten en indeks-rad har de verken score,
rutenett-kvote eller hysterese å bli målt mot, og spørsmålet for dem er bare om
de står under overlegget. To ting skiller dem fra resten av det passet.
Koordinatene er flis-lokale, så posisjonen legges sammen med `nestedSvgOffset`
— det samme regnestykket Stifinneren og 3D bruker. Og `useGhostTiles` døper om
`data-layer` til `data-ghost-layer` ved kloning, så velgerne må skrives om i
takt; den omskrivingen avledes av `SKJUL_VELGERE` framfor å stå som en andre
liste, for en kopi ville stått stille neste gang noen legger til et symbol.
Målingen caches som før per kart, men nå også mot antall fliser i
spøkelses-containeren: naboflisene kommer og går mens SVG-en står, og en ny
flis uten ommåling er en flis med navn som aldri viker.

---

## 2026-09-16 — v7.8.29: «Installer som app» øverst, og gul

Raden lå nederst i hovedmenyen, under skillelinja, i samme dempede grå som «Om
appen» — altså formet som det man leser til slutt. Men den er det ene valget i
menyen som endrer hva Lende ER for brukeren: installert får appen egen plass på
hjemskjermen, full skjerm og en start uten URL-stripe. Den er nå menyens første
rad, med appens egen gule aksent (#ffd84a, samme som hamburger-ringen og
våken-sporet) — en farge som ikke finnes noe annet sted i menyen, så raden kan
ikke forveksles med de grønne som navigerer. Ikonet er byttet fra en
nedlastings-pil, som er noe en nettleser gjør, til en telefon med pluss, og
undertittelen «Fritt lende på tur!» er et løfte og ikke en forklaring av
knappen. Raden vises som før bare når appen ikke alt kjører installert; da er
menyens første rad «Mine kart», uendret.

---

## 2026-09-16 — v7.8.28: «Grend / gård» viker for snarvei-raden

Stedsnavnene ble stående og lese tvers gjennom knappeteksten mens alt annet vek,
og grunnen lå i målingen og ikke i declutteren: navn-LOD-en måler hver navne-boks
ÉN gang per kart, mens stedsnavn-lagene ligger `display:none` i arket til
Kartlag-fana slår dem på. `getBBox()` svarer 0 × 0 på et skjult element, og
gjetningen som tok over — navnelengde × 4 i bredden, 6 i høyden — var så mye
mindre enn den ekte boksen at den ikke rørte radens hindring i det hele tatt.
Nettopp navnene med størst skrift på hele kartet (4,8–7,2 mm mot områdenavnets
3,0) var altså de som ble målt minst. Gjetningen leser nå den beregnede
skriftstørrelsen — `getComputedStyle` svarer også for et skjult element, og inne
i viewBoxen er 1 CSS-px = 1 user-unit — og en gjettet boks oppgraderes til den
ekte i det elementet blir målbart. Den siste er den generelle: et lag kan være av
i Kartlag-fana, men et grend-navn er også CSS-gatet på zoom-trinn, og et kart kan
lastes i begge tilstandene.

---

## 2026-09-15 — v7.8.27: Arkstørrelsen rettet, og et spørsmål «Nord er nord» reiste selv

Tallet var arvet fra den gang arket var fast. Bredden har vært en slider lenge —
2 til 16 km, med 8 som standard (`BREDDE_MIN_KM`/`BREDDE_MAKS_KM` i
`mapDensityRules.js`, `DEFAULT_MAP_WIDTH_KM` i `useMapSizePreference.js`) — og
formatet kan i tillegg være stående eller liggende, så «kvadratisk (2 × 2 km)»
var feil på begge halvdeler. Avsnittet om skjermretning sier nå at arket er
kvadratisk SOM STANDARD, på 8 × 8 km, og at bredden velges i Format-fana.

Den andre forekomsten sto i «Nord er nord», der 2 × 2 km bar et ekte argument:
konvergensen er praktisk talt konstant over ett ark, så rotasjonen er ren og
ingen koordinat er rørt. Argumentet holder fortsatt på det STØRSTE arket — målt
gjennom projeksjonen varierer avviket 0,25° fra kant til kant over 16 km i
Bergen og 0,39° i Kirkenes, altså under en halv grad der et kompass leser to og
en halv. Teksten sier nå det tallet i stedet for en arkstørrelse som ikke
finnes.

Samme seksjon har fått et spørsmål den reiste av seg selv og aldri svarte på:
har ikke alle kartapper nord opp? Jo — men de slipper unna fordi de bruker en
annen projeksjon, ikke fordi de har løst noe. Web Mercator har rette, loddrette
meridianer, så rutenettets nord ER sann nord overalt, og prisen er at
målestokken vokser med breddegraden. UTM er valgt fordi et turkart skal være et
ark med fast målestokk, og der krummer meridianene. Poenget er at skjevheten er
PROJEKSJONENS og ikke papirets — et norsk papirturkart trykkes med rutenettets
nord opp og har den i fullt monn. Spørsmålet står rett etter avsnittet som
reiser det, og bruker seksjonens etablerte form: spørsmålet i halvfett, svaret
etter (som «Hvorfor 9° øst, og ikke Greenwich?»).

---

## 2026-09-15 — v7.8.26: UTM skrevet helt ut, og en figur som tegner regelen

«Nord er nord» i «Om appen» hadde en setning som ikke gikk opp («Lende gjør sitt
eget slike valg») og en forkortelse som aldri ble forklart. Setningen er rettet,
og UTM er nå skrevet helt ut første gang den nevnes — Universal Transverse
Mercator, sone 32 nord. På toppen står en interaktiv figur: sonebåndene fra 0° til
36° øst på den breddegraden du velger, sentralmeridianene som stiplede midtlinjer,
og et kompass som viser hvor rutenettets nord ligger i forhold til sann nord.
Figuren TEGNER REGELEN framfor et bilde av den — båndene kommer fra `sonebaand` i
den nye, rene `lib/utmSoner.js`, som spør sonelogikken for hver kvarte grad, så
Sørvestlands-unntaket er ikke en strek noen har tegnet inn på 3°, det er grensa som
faktisk flytter seg i det man drar breddegraden inn i 56–64°, og Svalbards fire
brede soner dukker opp av seg selv over 72°. Tallene går gjennom projeksjonen og
ikke gjennom tilnærmingen γ ≈ (λ − λ0)·sin φ: `nordavvikISoneDeg` i `utm.js` er
samme kropp som `nordavvikDeg`, bare med en valgfri sentralmeridian, slik at
sammenlikningen mellom Lendes sone 32 og sonen du står i er to soner og ikke to
regnestykker. Betjeningen er to ekte `<input type="range">` med stedsknapper over;
draget i SVG-en er en snarvei oppå dem, ikke kontrollen selv. 21 enhetstester holder
sonereglene, og en røyk-sjekk på `/om` måler at grensene faktisk flytter seg.

Samme seksjon lovet dessuten en knapp som ikke finnes: «Sentrer» er absorbert av
kompassnåla nede til høyre, og den gjør to ting på ett trykk — zoomer ut til hele
arket og legger sann nord opp igjen. Teksten sier nå det knappen gjør.

---

## 2026-09-15 — v7.8.25: Arkene legger snarvei-raden sammen, og skilt viker som navn

Snarvei-raden svever i `--ovl-top`-sloten midt over kartet, og utfoldet er den
flere linjer høy — så et PUNKT-ark som åpnes med et long-trykk la seg rett oppå
den, med koordinat-headeren og snarvei-gitteret i hverandre og begge uleselige.
Halve regelen fantes fra før, men bodde i RADEN: et trykk på en snarvei eller på
et tannhjul legger den sammen, fordi begge fører bort fra raden. Arkene som
åpnes fra KARTET — long-trykket, et kulturminne, en NVE-målestasjon — går aldri
gjennom raden, og for dem fantes ingen regel. Den bor nå i MapView, ett sted for
alle arkene, av samme grunn som `useFloatAboveSheets`: en liste over arkene inne
i raden ville vært en andre kopi som kommer i utakt første gang noen legger til
et ark. Watchen fyrer på ÅPNINGER og ikke på tilstand, så et ark som lukkes lar
raden stå der brukeren etterlot den. Står sorteringen på, avsluttes den — den er
en modus i raden, og en modus man ikke kan se er en modus man ikke kommer ut av.

Den andre halvdelen gjelder det som ligger UNDER raden mens den står. Cellene er
halvgjennomsiktige, så et hvitt veinummer-skilt, et blått P og en holdeplass
leses tvers gjennom knappeteksten — meldt fra felt med skjermbilde. De tre har
det høydetallene har (v7.8.24): ingen plass i søkeindeksen, altså verken score,
budsjett eller rutenett-kvote, og spørsmålet for dem er bare «står den under
overlegget?». De går derfor inn i samme pass, med skiltet som ETT element — bare
teksten skjult ville latt det hvite rektangelet stå igjen. Bygg (ISOM 521, ikke
bymassen) er med, men med en strengere regel: `mapBuilder` slår umerkede bygg
sammen til én path per rutenett-celle på 1024 m, så en overlapp-test ville tatt
bort opptil en kvadratkilometer med hus fordi ett hjørne lå under raden. De
krever full dekning (`heltUnderHindring`), og konsekvensen er ærlig: på et kart
der bygningene er merget viker de først når hele cella ligger under raden. Skal
de vike hus for hus, må baken dele dem finere — en endring i BYGGET som bare
treffer nye kart.

En røyk-sjekk måler at et ark legger raden sammen og at en lukking ikke rører
den; en enhetstest bygger et ekte ark og holder velgerne fast mot det
`mapBuilder` faktisk emitterer, fordi en velger som slutter å matche feiler
stille.

---

## 2026-09-15 — v7.8.24: Høydetallene viker for snarvei-raden, som navnene gjorde

Et stort hvitt «472» sto igjen under snarvei-raden på et mørkt turkart etter at
stedsnavnene begynte å vike i v7.8.23 — meldt fra felt. Grunnen er at et
høydetall på en navnløs topp ikke er et navn i appens forstand: `SKIP_LABELS` og
`NUMERIC_RE` i søkeindeksen kaster `peak-ele`, og toppens egen indeks-rad får
`el = null` fordi det ikke finnes noen navne-tekst å skjule. Ingen mekanisme
eide altså tallet, og hindringen nådde det aldri. Navn-LOD-en har nå et eget,
enklere pass for dem: posisjonen leses med den samme `elementPosition`
søkeindeksen bruker, og det eneste spørsmålet som stilles er om tallet står
under et overlegg — de tas bevisst ikke inn i tetthets-budsjettet, for et
høydetall har verken score, rutenett-kvote eller hysterese å måles mot, og å gi
det en ville endret hvilke NAVN som får plass. Høyden på en navngitt topp ligger
som en inline `<tspan>` inni navne-teksten og var dekket fra før; kontur-tallene
står bevisst utenfor. Regelen selv er ren og enhetstestet (`underHindring`), og
en ny røyk-sjekk drar kartet så et tall vi vet er synlig havner under raden.

---

## 2026-09-15 — v7.8.23: Snarvei-raden skyver stedsnavn unna, og skiva er ett knepp tettere

Eieren meldte fra felt, med skjermbilder fra Søndre Krokvannet: et stort mørkt
stedsnavn som glir inn under snarvei-raden slår knappeteksten nesten ut. To grep
mot to ulike problemer, og ingen av dem er en uskarphet — en `backdrop-filter`
eller en `blur` ville gjort uttrykket tyngre enn begge feilene til sammen, og de
ble forkastet. Det STORE svarte er tatt der det hører hjemme, i kartet: radens
boks måles i skjermrom og sås inn i navne-declutterens R-tre som en opptatt
flate, så et stedsnavn ikke plasseres under raden i det hele tatt. Det koster
null per navn — kollisjonen spørres allerede én gang per kandidat — og gjelder
BÅDE ferske og sticky navn, ellers ville hysteresen holdt fast nettopp det
navnet som sto der da raden ble foldet ut. Bakgrunnsstøyen som blir igjen —
høydekurver og skravur — tas av at den lette skiva går fra 0,55 til 0,68.
Prisen er dokumentert: navn under raden forsvinner framfor å flytte seg, de er
fortsatt søkbare, og et valgt søketreff står over hele budsjettet og kan derfor
fortsatt havne der. En ResizeObserver mater boksen på nytt når raden endrer
størrelse (draget, tekstskalaen, sorterings-modus), og en watch i MapView fanger
at den forsvinner helt ut av DOM-en i en modus man går inn i uten å panorere.
Røyk-sjekken nøytraliserer `display: none` for å kunne måle i det hele tatt, og
kaster om den ikke finner navn i radens felt — «null synlige» ville vært en
gratis grønn.

---

## 2026-09-15 — v7.8.22: Snarvei-pilla knepet inn — grunnere bule, kortere bunn-stripe

Eieren så ramma i felt og ba om noen piksler tilbake: raden var raus med lufta
under knappene, og den konkave bula hang dypere enn den trengte. Bunn-stripa er
13 → 9 px, bula 76 × 22 → 68 × 18 px, og bulas to radier følger med så
`buleHjorne + overgang` fortsatt er nøyaktig `buleDybde` (11 + 7) — ellers får
S-en et rett stykke midt i svingen. Trykkflata er IKKE knepet inn med formen:
den var «to ganger bula», altså et UU-mål som fulgte et rent estetisk tall, og
ville stille falt fra 44 til 36 px. Den leses nå av `--trykk-opp`, som er
avstanden opp til 44 regnet av bulas faktiske dybde. Røyktestens måling av
samme flate talte `top` to ganger og rapporterte 66 der den ekte flata var 44 —
den dobbelttellingen ville sluppet nettopp denne regresjonen gjennom, og er
rettet i samme slengen.

---

## 2026-09-14 — v7.8.21: Ramma rundt snarvei-raden er én SVG-bane

Ramma satt sammen fra v7.8.19, men den var SATT SAMMEN: en boks med
`border-radius` på toppen, to kant-stumper som tegnet bunnstreken, og en bule
med egne kanter imellom. Tre elementer som møttes i to skjøter, og i hver skjøt
gikk en rett strek rett inn i en annen rett strek. Der linja skulle svinge ned
rundt håndtaket, ble det et hjørne.

En `border` kan per definisjon ikke gå UT av rektangelet sitt, og det var hele
grunnen til oppdelingen. En bane kan. `lib/snarveiRamme.js` tegner nå omrisset i
ett strøk, og overgangen inn til bula er en KONKAV bue — streken bøyer seg
utover før den bøyer innover. Det er den som gjør at bula leses som en utbuling
AV kanten framfor en knapp hengt under den. Fire radier er i spill: arkets
hjørner, bulas hjørner, og de to overgangene. `buleHjorne + overgang` er
nøyaktig `buleDybde`, slik at den konkave buen går rett over i det konvekse
hjørnet uten et rett stykke imellom — profilen er én sammenhengende S, og en
test holder de tre tallene i forhold.

Banen regnes i EKTE PIKSLER, og det er det som gjør at modulen kan være ren.
Alternativet — én SVG strukket med `preserveAspectRatio="none"` — ville dratt
hjørnebuene og streken ut av form i det raden ble bredere enn høy. Kallstedet
måler pilla med en ResizeObserver og setter `viewBox` til de samme tallene, så
én brukerenhet ER én piksel og ingenting skaleres. Streken er 2 px i alle
tekststørrelser; det er bare formen som vokser. Sorterings-modus setter
bulebredden til 0 og får et rent avrundet rektangel — en utbuling rundt
ingenting er bare en bulk.

**Bula henger UTENFOR pillas boks, og layouten visste det ikke.** «Sorter
snarveier» og «Stil» la seg rett oppå den, fordi flex-kolonna regner med at
pilla slutter ved bunnlinja. Pilla har nå en `margin-bottom` lik bulas dybde.
Røyksjekken måler det direkte: en overlapp mellom håndtaket og de to knappene
er en feil, og sjekken drar raden ut først — de finnes bare da, og en
overlapp-sjekk mot et tomt DOM er en sjekk som alltid består.

Enhetstestene leser banen som TALL og ikke som en streng. De holder fast at den
ikke folder seg (den konkave buen kan ende dypere enn der bulas hjørne
begynner, og da snur `V` oppover — et hakk i streken som er umulig å se i en
`d`-streng man bare kikker på), at bula er midtstilt, at bare de to overgangene
har `sweep-flag: 0`, og at en smal rad klemmer radiene framfor å krysse seg
selv. Hjelperen måtte tokenisere banen: første utgave plukket «to tall etter
hverandre» og traff radiene i hver `A` som om de var et punkt, så testene ble
røde på en riktig bane.

---

## 2026-09-14 — v7.8.20: Lettere glass i snarvei-raden, og grået er borte

To ting eieren meldte om ramma fra v7.8.19: den var fortsatt for tung, og den
var grå på en måte som fikk alt til å se avslått ut. Begge er rettet, og de har
hver sin årsak.

TYNGDEN ER ET AREAL-SPØRSMÅL. Skiva fra kompassnåla er 0,82, og den alfaen er
riktig på en 48 px rundskive i et hjørne — man knapt merker den. Den samme
alfaen over snarvei-raden er turkartets største overlegg, midt i toppen av
arket der man leser. `KART_SKIVE_LETT` er derfor samme materiale i en annen
vekt (0,55), og raden bruker den mens nåla beholder sin. De to spriker ikke av
det: kulør og valør-regel er den samme, og en test krever at de deler kulør og
at den lette faktisk ER lettere — blir de like, har den ingen jobb og kan
slettes. Prisen er målt og bevisst: jo lettere flata er, jo mer av kontrasten
under teksten kommer fra ARKET. Testen måler mot hver kart-bunn katalogen har,
men den kan ikke måle en høydekurve som tilfeldigvis ligger under en etikett.
Går man lettere enn dette, er det lesbarheten som betaler.

GRÅET HADDE TO KILDER, og ingen av dem var et kontrast-tall. Den ene var den
mørke valøren: zink-700 (`#3f3f46`) er en MIDTGRÅ, og med off-white blekk
(`#e4e4e7`) på er det to nabotoner i samme grå familie — det leses som nedtonet
innhold uansett hvor mye kontrast tallene sier det er, og grått er nettopp
fargen appen ellers bruker på det som ikke virker. Flata er nå zink-900-nær og
blekket nær hvitt: mørkt glass framfor grå plast, og kontrasten mellom flate og
innhold gikk OPP, ikke ned (8,8:1 → 15,5:1 på blekket). Den andre kilden var
strekene: en grå kant rundt hver lyse brikke, pluss en 40 % ramme rundt det
hele. Cellekanten er nå `transparent` i hvile — den MÅ stå i boksmodellen, ellers
vokser cella 2 px per rad i det sorterings-modus setter farge på den (v7.7.5),
men den trenger ikke ha en farge — og ramma er nede på 26 %. Ikonene og
etikettene står i fullt blekk og bærer raden alene.

En ny test holder de to fra hverandre der det faktisk skjedde: blekket i mørk
valør skal ligge nær hvitt og flata nær svart, ikke midt imellom. Et
kontrast-tall alene ville ikke fanget dette — `#e4e4e7` på `#3f3f46` besto med
god margin og så likevel avslått ut.

---

## 2026-09-14 — v7.8.19: Snarvei-raden er en ramme, og håndtaket er en bule i den

Raden fikk kompassnålas skive i v7.8.18, og da ble det tydelig hva den egentlig
koster: den er det STØRSTE overlegget i turkartet, den ligger midt i toppen av
arket der man leser, og den dekket det. Nå bærer bare CELLENE en flate. Rammen
holder dem sammen, kartet er synlig mellom knappene, og raden leses som et
verktøy PÅ kartet framfor et panel foran det. Cellene har fått skiva i stedet —
uten en flate under seg er en 10 px etikett over høydekurver ikke til å lese, og
det er nettopp cellenes flate som gjør at rammen KAN være tom. Det samme gjelder
knott-boksene og de to sorterings-knappene.

Håndtaket er ikke lenger en strek nederst inne i en boks; det er en BULE i
bunnrammen. Rammen har derfor ingen bunnkant av seg selv — den tegnes av to
kant-stumper med hvert sitt hjørne, og bula imellom, som er dypere enn stumpene.
Det er grunnen til at bula ikke bare kunne vært en tab hengende under en hel
ramme: da ville streken gått tvers over toppen av den, og det leses som en knapp
klistret på en boks framfor som en utbuling av den. Av samme grunn tegnes
sidekantene av rulleboksen og kant-stumpene og ikke av pilla: en `border` på
pilla ville løpt langs hele høyden, også forbi bunnrammen, og bunnhjørnene måtte
enten stått rette eller fått en bue med pillas egen rette kant synlig inni.

Bula og bunnrammen skalerer med tekststørrelsen gjennom MÅLENE og ikke gjennom
`zoom`: en zoomet bule ville fått 2 px ramme ved 200 %, og da møter en dobbel
strek en enkel i skjøten mot kant-stumpene. Streken er 1 px i alle skalaer, det
er bare formen som vokser. Trykkflata er 44 px via `::after` — bula selv er
26 px, fordi det er så dypt en strek kan bule ned uten å bli en boks, og knappen
er eneste tastatur-inngang til skuffa.

`select-none` på pilla er ikke pynt, og den kostet en feilsøking. Uten den kan et
pekertrykk i pilla starte nettleserens egen dra-og-slipp (`dragstart`), og den
sender `pointercancel` — som river hele drawer-draget etter én eneste
`pointermove`. Symptomet er at skuffa «ikke følger fingeren» i noen situasjoner
og gjør det fint i andre, avhengig av hva som lå i markeringen fra forrige
trykk, og `onDraStart` kan ikke svare med `preventDefault` fordi den ville tatt
`click` fra snarvei-knappene.

Røyksjekken «dra-håndtaket har samme luft i snarvei-skuffa og punkt-arket» måler
nå det den kan måle: arkene beholder regelen om lik luft over og under, mens
raden har forlatt den — en bule har en DYBDE, ikke en polstring. Det som måles
der i stedet er de to tingene som gjør den til en bule og ikke en knapp klistret
under en boks: at den henger lenger ned enn bunnstreken den sitter i, og at den
er midtstilt i ramma. Trykkflata måles med.

---

## 2026-09-14 — v7.8.18: Snarvei-raden har fått kompassnålas flate

Raden lå på `bg-overlay/90` — UI-temaets token, altså nesten svart i mørkt
tema — mens kompassnåla rett under er en halvgjennomsiktig skive som følger
ARKET. To flater side om side over det samme kartet, med hver sin regel, og
eieren så at de ikke matchet. De gjør det nå.

To ting skilte dem, og bare den ene var fargen. Den andre er den viktige: nåla
spør om KARTET er mørkt (`mork`), raden spurte om UI-TEMAET er det — og det er
to ulike spørsmål, for man kan godt lese et lyst kart i mørkt UI-tema. Å bare
kopiere hex-en over ville altså latt de to sprike igjen i nøyaktig den
situasjonen `mork`-propen finnes for. Paret bor derfor i én ren modul,
`lib/kartFlate.js`, og begge flatene spør den; raden har fått en `mork`-prop
som MapView mater med samme `isDark` nåla får.

Overstyringen settes som CSS-VARIABLER på radens ytterste boks og ikke som
farger på hver enkelt flate. Nesten alt i raden er allerede avledet av
`--color-ink` og `--color-overlay` — cellenes ton-i-ton-flate, kanten,
håndtakets strek, knott-boksene, «Stil»-knappen under pilla — så én
omdefinering flytter dem alle, og en ny flate som følger tokenene blir med av
seg selv. Samme grep som `.on-accent` i style.css. `--color-ink-2/-3` må med:
de er faste farger per UI-tema (v6.5.48), så en lys ink-3 ville blitt stående
på en hvit skive. Det samme gjelder fokusringen, som er hvit i mørkt tema.
`bg-overlay/90` er blitt `bg-overlay` uten opasitet, siden alfaen nå ligger i
skiva selv — en opasitet oppå ville gjort raden gjennomsiktigere enn nåla den
skal matche.

Ett unntak går motsatt vei: «Ferdig» i sorterings-modus har blekket som
BAKGRUNN og skiva som tekst, og en halvgjennomsiktig tekstfarge slipper flata
under gjennom bokstavene. `KART_SKIVE_OPAK` er skivas egen kjerne uten alfa,
til akkurat det.

`kartFlate.test.js` måler hvert blekk-nivå mot hver eneste kart-bunn katalogen
har — klassifisert med `erMorktTema`, altså den SAMME regelen som avgjør
hvilken skive som brukes, så et nytt tema med en ytterligere bunn måles av seg
selv. Gulvet er 4,5:1; det strammeste tilfellet i dag er ink3 på mocha-arket
med 4,6. Testen holder også nivåene monotone, og at verken nåla eller raden
skriver fargene selv — en gjeninnført literal i én av dem er nettopp den
drivingen modulen finnes for å hindre.

Merk at topprada og linjal-boksen fortsatt er den svarte overlay-flata. Det er
med vilje her og nå — bestillingen gjaldt snarveiene og nåla — men de to
flatene som ligger i kartplanet er nå én familie, og resten er et eget
spørsmål.

---

## 2026-09-14 — v7.8.17: Lende-chatten er radens siste snarvei, og nåla har rykket ned i hjørnet

Chat-knappen nede til høyre i turkartet er borte, og chatten er i stedet den
siste snarveien i raden over kartet — plass #12, bak «Hjelp» og «Valg», fordi et
spørsmål til Lende er noe man skriver når man har stoppet og ikke noe man rekker
etter mens man går. Porten er nøyaktig den samme som knappen hadde: snarveien
bærer `kunChat`, og uten invitasjonstoken finnes den ikke i det hele tatt —
uinviterte ser fortsatt ikke at funksjonen er der, verken i raden eller i
sorteringen. Mekanismen er den `snarveierIRekkefolge` hadde i v7.1.0 og som ble
rullet tilbake med resten i v7.2.0; forskjellen denne gangen er at det er ÉN
snarvei som flytter inn og ikke syv, så raden ikke vokser til den fire linjer
høye svarte boksen felttesten den gang svarte med. De to portene holdes fra
hverandre i katalogen og i testene: `kunEgne` gjelder KARTET (et demokart har
verken egne markeringer eller GPS-spor), `kunChat` gjelder BRUKEREN.

Kompassnåla har med det rykket ned i hjørnet knappen etterlot. Løftet fra v7.8.4
— «3rem × tekstskalaen», altså Lende-knappens egen høyde med `zoom` — fantes
bare fordi den knappen sto under; et løft over ingenting er en nål som svever,
så propen `overChat` er slettet framfor å bli stående på `false` hos hver kaller.
Nåla deler nå bunnlinje med linjalen nede til venstre, fra den samme
`useFloatAboveSheets`: ett tall, to kanter. Ruteplanleggeren og innholdssidene
beholder sin egen Lende-FAB — `kart-vis` blir stående i `UTEN_GLOBAL_CHAT`, men
grunnen er en annen enn før: en global knapp her ville vært en andre inngang til
det samme, og den ville dessuten lagt seg oppå nåla.

Røyktesten som målte «linjalen og Lende-FAB-en deler bunnlinje, med nåla rett
over FAB-en» måler nå nåla der den før målte FAB-en, og krever i tillegg at
FAB-en faktisk er borte fra turkartet — et kart med begge ville hatt to knapper
i samme hjørne. Sjekken av FAB-en selv er slettet, men de to lærdommene den bar
er ARVET av den nye chat-sjekken og ikke mistet: at tappet må gjøres med
FINGEREN og modalen bli stående etterpå (kompatibilitets-klikket ~25 ms etter
`touchend` traff bakteppet og lukket chatten igjen fram til v7.3.3 — en måling
med musa sto grønn hele veien), og at snakkebobla må være symmetrisk om 12/12 i
viewBoxen (v7.7.3). Den siste måles nå mot ikonets EGEN boks og ikke mot
knappen, altså på glyfen framfor på hvilken flate som tilfeldigvis bærer den —
samme ikon står fortsatt i FAB-en på forsiden og i ruteplanleggeren. Sjekken
måler i tillegg porten i begge retninger: ingen av delene finnes i en
enhetstest, siden prosjektet ikke monterer Vue-komponenter.

---

## 2026-09-14 — v7.8.16: Samme GPS-varsel på alle tre flatene

Utsnitts-velgeren sto igjen med den lange varianten av GPS-feilen — etiketten
pluss «Trykk på låsikonet i adressefeltet og sett Posisjon til «Tillat» — eller
søk opp stedet i stedet.» — og uten noen X, mens hovedmenyen og «Mine kart» fikk
den korte med en vei ut i v7.8.14. Begrunnelsen den gang var at boksen i
velgeren står alene på en tom flate og har plassen til rådet, men plass er ikke
et argument for å si mer: samme feil i to lengder leses som to ulike feil. Alle
tre bruker nå `GpsFeilVarsel`, og `GPS_FEIL_RAAD`/`gpsFeilForklaring` er slettet
framfor å bli liggende som en andre tekst ingen kaller. Teksten er dessuten
loddrett midtstilt i boksen, som den skulle vært fra starten når linja er én.

Størrelsen er samtidig flyttet fra `text-[13px]` til `em`, og det var en ekte
feil: boksen står i to ulike skalerings-regimer — hovedmenyen setter en rot-font
på `16px × tekstskalaen` og måler alt annet i `em`, mens AppModal legger `zoom`
på kroppen — og en absolutt piksel-verdi følger bare det siste. Varselet var
derfor det ene i menyen som ikke vokste med brukerens skriftstørrelse. X-en
beholder sine 28 px, som A-knappen og lukkeknappen i hver ark-header: den er
veien tilbake fra et valg som nettopp gjorde alt større. Røyktesten måler
forholdet mellom to skalaer i menyen, ikke et pikseltall, og har fått en sjekk
på at velgerens boks er kort og lar seg lukke.

---

## 2026-09-14 — v7.8.15: Mindre ark, færre fliser, og piler som ikke lover for mye

Maksbredden for et kart er ned fra 20 til 16 km. At store ark BÆRER var sant og
er det fortsatt, men det er ikke det samme som at de er verdt å vente på: et
20 km-ark er 400 km², altså 56 % mer Overpass-respons og DEM enn 16 km, på den
ene stien der man står og ser på en tom skjerm. En lagret preferanse over taket
faller til standarden av seg selv.

Flis-taket for mosaikken er ned fra 25 til 9 — et 3 × 3-ark, som er den største
mosaikken en dagstur trenger. Med 25 kunne man bygge seg til et 5 × 5 der de
ytterste flisene lå så langt unna at de ble kappet igjen ved neste promotering,
altså arbeid man ventet på og så mistet.

Og fordi ni er et tak man faktisk når, skjules nå de åtte lende-pilene når arket
er fullt. Pilene er hele kontrakten for hvordan arket vokser — de sier HVOR, og
de sier HVA DET KOSTER («+N fliser» i pilla) — og på et fullt ark kan de ikke
holde noen av delene: trykket avvises av porten, og alt man får er en toast. En
knapp som lover noe og så nekter er verre enn ingen knapp, og verst nettopp her,
der pilene dokker langs skjermkanten og leses som eneste vei videre. Pilene og
porten spør samme funksjon (`plassIArket`), så de kan ikke bli uenige om hva
«fullt» betyr. «Fyll hullene» og «Gjør arket firkantet» står som før: et hull
inne i arket kan tettes så lenge det finnes plass.

«Maks kartfliser» er ute av Format-fana. Tallet har vært fast siden v7.0.0 og sto
der som ren opplysning, med en undertekst om at de fjerneste flisene kappes —
en oppførsel man ikke møter lenger. Det står fortsatt i Utvikler-fana, der det er
diagnostikk. To toast-tekster som ba brukeren «øke «Maks kartfliser» i
Innstillinger» sier nå hva grensa er i stedet for å peke på en knott som ikke
finnes.

---

## 2026-09-14 — v7.8.14: Fritt lende slettet, «Nytt turkart» i stedet

Fritt lende er borte — viewen, knappen, `lib/frittLende.js`, ruta, fana i «Om
appen» og røyk-sjekkene. Modusen lovte ett kart der du står uten et skjema
først, og prisen var et ark som ikke hadde navn, ikke kunne deles og forsvant
med det neste. Plassen i hovedmenyen er gitt til det løftet uten den prisen:
raden «Nytt turkart» med en grønn pluss, en kart-nål og en undertekst som sier
hva du får før du trykker — «8 × 8 km · fra din posisjon», med DIN lagrede
bredde hvis du har dratt slideren. Ett trykk henter posisjonen og bygger et
helt vanlig turkart, som havner i «Mine kart» og kan deles. `/fritt` er en
redirect til forsiden, og de to gamle arkene (1–5 MB hver) slettes fra
IndexedDB én gang ved oppstart.

Nekter nettleseren oss posisjonen, står det nå en gul boks rett under knappen:
«GPS-tillatelse avvist», med en X. Den samme boksen i «Mine kart» bar tidligere
hele rådet om låsikonet i adressefeltet — tre linjer nettleser-instruksjon over
kart-lista, uten noen vei ut. Etiketten alene holder der; rådet blir stående i
utsnitts-velgeren, som har plassen.

Standardbredden for nye kart er tilbake på 8 km fra 10. Et 10 × 10 km-ark er
56 % mer areal, altså mer Overpass og flere DEM-celler på nøyaktig det steget
der man ennå ikke har noe å se på. Auto-ekvidistansen følger med ned til 20 m,
som er FINERE høydekurver enn 25 — 8 km-arket taper bare kantene. Den som vil ha
N50-arket drar slideren til 10.

Vanntemperaturen fra NVE kunne vise gårsdagen. Målingen ble cachet i 24 timer,
så en verdi hentet kl. 23 sto som «siste måling» hele neste dag mens
sildre.nve.no forlengst hadde nyere tall. Taket er nå én time, som er HydAPIs
egen oppdateringstakt. Offline-bruken er ikke ofret: svarer ikke nettet, leses
den gamle raden uansett alder — og målingen har alltid stått med sitt eget
måletidspunkt.

Søke-overlayet i kartet ble klippet nederst ved 150 % tekst og større. Taket var
et fast tall mens boksen henger i en slot som vokser med tekststørrelsen, så
marginen krympet for hvert hakk og ble negativ ved 200 %. Høyden regnes nå fra
samme slot, og siste trefferad er innenfor skjermen på alle innstillinger.

---

## 2026-09-14 — v7.8.13: Hjelpen flyttet til kartet den forklarer

Sletter man kartet man står i — fra «Mine kart» i hovedmenyen — ble det ikke
borte: SVG-en lå ferdig rendret på skjermen med nabofliser rundt, og visningen
oppførte seg som et kart helt til man lastet på nytt. Nå melder `deleteMap` fra,
og visningen dekker flata med «Kartet er slettet» og de to veiene videre: «Mine
kart» og «Nytt turkart», begge menyens egne modaler. Meldinga ligger over
snarvei-raden og Lende-knappen med vilje — man skal ikke kunne måle en avstand
i et kart som ikke finnes — og vi navigerer bevisst ikke bort av oss selv: den
som nettopp ryddet i lista skal få se hva som skjedde.

Ny bryter i hovedmenyen: «Åpne eksterne lenker i ny nettleser», av som standard.
Bakgrunnen er et feltfunn som ser ut som en feil i Lende: åpner man ut.no fra
infopanelet, blir nettleserens egen URL-stripe stående nede i venstre hjørne
etterpå — tydeligst i Fritt lende, der det ellers ikke er noe chrome over
kartet. Stripa er nettleserens: en `_blank`-åpning fra en installert PWA legger
seg i et minimalt nettleser-lag oppå appen. Med brytera av navigerer lenkene i
samme fane, og telefonens tilbake-knapp fører rett hjem til kartet. Brytera
gjelder ALLE utgående lenker — ut.no og Google Maps fra infopanelet,
kulturminnesok.no, NVEs stasjonssider, Naturbase-faktaark og leksikon-lenkene i
3D-himmelen — og reglene bor i én composable, slik at en ny lenke ikke kan bli
et unntak uten at noen har gjort den til det.

Tegnforklaringen lå som en rad i hovedmenyen, under ledeteksten «Hjelp i lende»
— altså bak hamburgeren, på det ene stedet i appen der kartet ikke er synlig, og
fire trykk unna symbolet man lurer på. Den er nå snarveien «Hjelp» over kartet,
med et spørsmålstegn som ikon, nest sist i raden — rett foran «Valg», av samme
grunn som «Valg» er sist: det er noe man slår opp i når man har stoppet.
Tema-velgeren i tegnforklaringen starter dessuten på kartets eget tema — slår du
på «Natt», er prøvene mørke — men valget der skriver ikke tilbake, for den som vil se hvordan myr ser ut i Sepia skal slippe
å bytte kartets tema for å få vite det. «Spør Lende» er ute av menyen med samme
begrunnelse: chatten har bodd i Lende-knappen nede til høyre siden v7.2.0, og
med begge radene borte har ledeteksten ingenting å lede.

I menyen er ledeteksten «Visning» borte — den var overskrift for tre tema-knapper
med sol, måne og lyn — og «Tekststørrelse» har fått sin egen blokk med
ledeteksten «Tekst i Lende», i samme versal-form som «Hold skjermen våken».
Navnet sier hvor den gjelder: appens egen tekst, ikke kartets.

Tips-teksten i infopanelet viste til «Mer»-knappen og til strek og relieff som
piller i snarvei-raden. Begge deler er borte: «Mer» ble appens grå drawer-håndtak
i v7.4.0, og knott-pillene ble et eget dra-nivå med skyvere i v7.8.0. Teksten
peker nå på håndtaket under raden — og på «Stil»-knappen, som er den korte
veien til de samme to knottene.

---

## 2026-09-14 — v7.8.12: Fire faner, og ett navn per ting

Innstillinger-skuffa het «Kartlag» og «Kartstil» på de to første fanene — samme
prefiks, i en rad som uansett bare handler om kartet, og med de seks første
tegnene felles på nøyaktig den flata der bredden er knappest. De heter nå
«Detaljer» og «Stil». «Stemning» er ikke lenger en FANE: den var en andre fane
for det samme spørsmålet Stil-fana alt eier — hvordan kartet skal se ut — så
begge tingene i den er flyttet dit. Nedtrekket for skrift på kart-navn står nå
over Strek, og den monokrome familien nederst, under relieff: kartstilen øverst
er valget man tar, stemningen er finpussen på det, og skuffa er ellers sortert
grovest først. Mørkt kart nås fortsatt raskest med «Natt»-snarveien over
kartet — samme tilstand, ikke en kopi.
Sti-seksjonen heter «Tilpass sti», og strek-seksjonen viser de fire
skyveknappene man faktisk drar — høydekurver, stier, liten vei og stor vei.
Stup, naturreservat-omriss, store bygninger, idrettsbaner og båtruter er borte
fra FANA, ikke fra `STROKE_GROUPS`: den lista er kontrakten MCP-verktøyet
`juster_kart` validerer mot og den kartstilene setter sine egne vekter i.

---

## 2026-09-14 — v7.8.11: Et vaklete trykk på en snarvei er et trykk

Hele snarvei-pilla er gripeflate, og draget tar tak etter seks piksler — men en
tommel står aldri helt stille på en knapp. Nettleseren leverer likevel et klikk
i slike tilfeller (dens egen tapp-slop ligger rundt femten piksler), og raden
avlyste nettopp det klikket: skuffa dokket tilbake der den sto, snarveien eller
tannhjulet gjorde ingenting, og man måtte trykke en gang til. Symptomet ble
meldt som «etter at jeg har dratt baren ned må jeg klikke to ganger», men
draget var bare veien dit — feilen satt i trykket etterpå. Nå avgjør
STREKNINGEN ved slippet om gesten var et drag: kom fingeren aldri forbi seksten
piksler, legges dra-posisjonen tilbake uendret og klikket får gå. Avlysningen
oppheves da synkront og ikke i en makrotask: nettleseren leverer klikket i
samme omgang som `pointerup`, altså før en `setTimeout(…, 0)` rekker å kjøre. En røyk-sjekk trykker på en snarvei med åtte pikslers vandring og
krever at handlingen skjer på første trykk; den er verifisert i begge
retninger.

---

## 2026-09-14 — v7.8.10: «Stil» åpner snarvei-skuffa helt

Kart-knottene — strek og relieff — lå bak et ANDRE drag i snarvei-skuffa, og et
drag avdekker seg selv bare for den som allerede drar. «Stil» står nå ved siden
av «Sorter snarveier» på nivå 1 og tar skuffa helt ut i ett trykk, med begge
skyveknappene framme. Den deler skjebne med naboen: begge handler om SKUFFA og
ikke om kartet, så begge toner ut med det samme draget som toner knottene inn,
og begge er borte i sorterings-modus. En røyk-sjekk måler alle tre delene —
borte sammenlagt, ett trykk gir Strek + Relieff, borte igjen på nivå 2.

---

## 2026-09-14 — v7.8.9: tannhjulet i knott-panelet legger raden sammen

Tannhjulene ved «Strek» og «Relieff» i snarvei-skuffa åpnet Innstillinger →
Kartstil, men lot selve raden stå utfoldet bak skuffa — så den lå der og tok
kartflate når man lukket innstillingene igjen. Et trykk på et tannhjul fører ut
av raden på samme måte som et trykk på en snarvei, og legger den derfor sammen
med den samme regelen (`dra = 0`), inkludert `sluk`-vakta som svelger klikket
etter et drag.

---

## 2026-09-12 — v7.8.8: flisene bygges to og to

Punkt 22 fra ytelsesanalysen (`docs/YTELSE_TURKART.md`), det ene som ikke var med i v7.7.14: både kant-utvidelsen (`extendMap`, hjørnepilene) og «Fyll hullene» / «Gjør arket firkantet» (`byggCeller`) bygde flisene SERIELT med `for … await`, så et trykk på en hjørnepil med tre nye fliser var tre fulle pipeliner etter hverandre — og Overpass er 81–97 % av hver. Nå kjøres høyst to i flukt gjennom `lib/parallellBygg.js` (`kjorMedTak`, ren og enhetstestet: tak, rekkefølge, isolerte feil, abort). Taket er to fordi det er Overpass sin grense og ikke vår: hvert bygg kappløper alt to speil, så to bygg er fire samtidige forespørsler, og speilene svarer 429 per IP — hver 429 spiser ett av tre forsøk med backoff. Prisen på telefonen er to workere og to DEM-er i minnet samtidig; gevinsten ligger i nettventinga, som dominerer.

Tre ting følger med. `extendMap` er nå per-flis, som `byggCeller` alltid har vært: én flis som feiler forkaster ikke naboen som bygges samtidig — det som lyktes tegnes og panoreres til, og toasten sier hvor mange som feilet. Chip-teksten viser spennet som pågår («Bygger utsnitt 1–2 av 3 …», «Utsnitt 1–2/3: Henter kartdata …») og den ferskeste meldinga fra et bygg som FORTSATT pågår (`lagFramdrift`) — ikke bare den siste som kom, for den kan være «Bygger SVG …» fra et bygg som nettopp ble ferdig mens naboen fortsatt henter; med én flis er tekstene nøyaktig som før. Og X-en aborterer begge i flukt og starter ingen nye; et avbrudd telles som avbrutt og ikke som feil, så toasten sier «Avbrutt» med det som ble beholdt, i begge løkkene.

---

## 2026-09-12 — v7.8.7: Natt kvitterer med en gang, og skriften settes ved slipp

«Natt» brukte 2–3 sekunder på å svare. Ingenting var tregt i seg selv — alt lå
bare i samme synkrone watch-flush, og en nettleser maler ikke midt i en
oppgave. Tungvekteren er relieffet: blend-modusen snur på hvert lys↔mørke-bytte,
så båndene bygges om med d3-contour over hele DEM-et, og toppen av det rev
tema-byttet hele spøkelses-mosaikken og leste den inn igjen fra IndexedDB.
Paletten og lag-synligheten males nå først, i det trykket skjer, og relieffet
kommer etter at det bildet er på skjermen (`lib/etterMaling.js`, to
requestAnimationFrame-er). Et nytt bytte avbryter et ventende etterspill.
Spøkelsesflisene re-tones i stedet for å rives — temaets CSS-variabler arves ned
i dem av seg selv — og relieff-båndene caches per blend-modus, så en vipp
tilbake er gratis. Ingen spinner: arbeidet er ikke borte, det er flyttet bak
kvitteringen på at trykket ble registrert. Tekststørrelse-slideren i hovedmenyen
setter skalaen ved SLIPP og ikke per piksel under draget: hele appen reflowet
mens fingeren sto på håndtaket, så sporet flyttet seg under tommelen. Prosenten
over sporet følger likevel fingeren, og plassen den står i er reservert for den
største verdien, så ingenting rikker seg mens tallet vokser.

---

## 2026-09-12 — v7.8.6: Tannhjul i stedet for Skarp/Mjuk, ny «Natt»-snarvei

Skarp/Mjuk-pilla nederst i snarvei-skuffa er fjernet, og med den hint-boblen
som svarte under raden på et trykk man gjorde inne i skuffa. I stedet står det
et lite tannhjul ved hver av de to skyvene: begge åpner Innstillinger med
Kartstil-fana valgt og ruller til henholdsvis «Strek» og «Relieff», der
relieff-stilen alltid har hørt hjemme. Raden sier ikke lenger hvilken stil som
er i bruk — den følger det brukeren har valgt fra før, eller standarden.
Rullingen måles med `offsetTop` mot rulleflata og ikke med `scrollIntoView`,
som kan dra hele appen ut av sin egen ramme. Den stiplede kantlinja per knapp i
sorteringsmodus er hevet til full ink-farge; den var der hele tida, men på 45 %
var den ikke til å se. Ny snarvei «Natt» på plass #9, foran «Valg»: månen
bytter turkartet til mørkt tema, og knappen heter da «Dag» med et sol-ikon.
Bryteren «Turkart i mørkt tema» er tatt ut av hovedmenyen — den gjaldt bare
kartet. En ny id i katalogen legges nå rett bak sin nærmeste nabo i en lagret
rekkefølge, slik at «Natt» havner foran «Valg» også for den som har sortert
raden selv. Og ikonet foran «Mine ruter» i hovedmenyen henger endelig sammen:
den buede streken gikk fra løse lufta under den øverste sirkelen til et punkt
forbi den nederste, og er nå ett eget subpath i absolutte koordinater fra kant
til kant.

---

## 2026-09-12 — v7.8.5: kart-faktaene under Detaljer, og insetets gester bak en bryter

Punkt-arkets header bar fire linjer: koordinatene man kom for, og så
målestokk, ekvidistanse, ISOM-variant og DEM-kilde. De tre siste beskriver
ARKET og ikke punktet, så de står nå under Detaljer, ved mini-kartet de
faktisk handler om. Prisen er at de først er synlige når skuffa er maksimert
— det er der detalj-blokka bor. «Åpne stedet i»-etiketten er fjernet: to
knapper med hvert sitt «åpne i nytt vindu»-ikon og navnet på tjenesten sier
det samme, og etiketten dyttet dem ned på en egen linje ved stor tekst.
Hintet «dra · knip for zoom» var en påstand uten en bryter bak seg: insetet
tok draget, også det loddrette, så et forsøk på å rulle videre i arket zoomet
mini-kartet i stedet. Hintet er nå etiketten til en bryter som slår gestene
på, og den er AV som standard — da lar insetet draget gå videre til arket, og
`touch-action` følger flagget i stedet for å stå fast på `none`. Med bryteren
på kommer en liten kvadratisk knapp i nederste høyre hjørne av preview-kartet:
den legger utsnittet tilbake der det åpnet, sentrert på det røde krysset. Den
finnes ikke med gestene av — uten dem kan man ikke ha flyttet noe, og en knapp
som ikke gjør noe er verre enn ingen knapp. Bryteren bor i MapView og ikke i
arket, fordi insetet bygges på nytt hver gang skuffa maksimeres, og den
nullstilles når arket lukkes.

---

## 2026-09-12 — v7.8.4: fri tekststørrelse, nåla til høyre og et tak på snarvei-skuffa

Tekststørrelsen i hovedmenyen er ikke lenger fire knapper, men én slider fra 100
til 200 % i hele prosent — den som må ha 135 % for å lese uten briller, har ikke
125 og 150 å velge mellom. A-knappen i arkene beholder de fire hakkene, fordi
plassen der er ett trykk og ikke et spenn, men den VISER den satte prosenten
nøyaktig og flytter til første hakk over den. Kompassnåla har flyttet fra
venstre kant til det nedre HØYRE hjørnet, rett over Lende-knappen: venstre kant
bar to ting som vokser med tekststørrelsen, høyre kant hadde én knapp og ellers
ingenting. Løftet er en knapphøyde ganget med tekstskalaen, så nåla ikke lander
oppå Lende-knappen ved 200 %, og er chatten ikke aktivert står nåla alene.

Snarvei-skuffa har fått et tak regnet av viewporten, og innholdet ruller inne i
pilla mens håndtaket står utenfor rulleflata. Uten taket ble pilla så høy som
gitteret og knott-panelet målte, og ved 200 % tekst betød det at håndtaket —
den ene kontrollen som legger skuffa sammen igjen — havnet under nederste
skjermkant. Åpen ligger raden nå over både kompasset og Lende-knappen.
Sorteringens forklarende tekst er borte (draget forklarer seg selv; meldingen
blir stående som et usynlig live-felt for skjermlesere), og det samme er streken
over strek-slideren. I Kartstil er av/på-bryteren for relieff fjernet: null på
slideren betyr av, akkurat som knotten i snarvei-raden — to flater med hver sin
modell for det samme spørsmålet var én for mye.

---

## 2026-09-12 — v7.8.3: Fritt lende — ett trykk, mindre knapp, betinget angre

Hovedknappen i Fritt lende krevde to trykk når man hadde gått ut av arket: ved
kald start er GPS alltid av, så første trykk startet bare posisjonen og svarte
med den gule «7,9 km fra …», og først det andre hentet kartet. Invarianten bak
det — «første tap etter en fersk last starter bare GPS» — målte ØKTA og ikke
STEDET, og er nå fjernet på bestilling. Et trykk med GPS av forplikter seg til å
bygge, og avstandsporten på 250 m prøves på nytt i den nye, rene `etterFix` når
fixen lander: samme port, stilt når svaret finnes. Prisen er akseptert og
skrevet ned — åpner du modusen hjemme med et ark fra fjellet, erstatter ett
trykk nå det arket. Knappen selv er 56 → 48 px med et rent siktekors uten prikk
og bue i midten: de to leste eieren som et øye, og etter at knappene fikk
tekstskalering i v7.8.2 gjorde `zoom` de åtte pikslene mot hamburgeren til en
faktor (112 mot 80 ved 200 %). 48 px klarer 44 px-minstemålet i alle fire
trinn. Angre-toasten er til slutt blitt betinget: over én kilometer mellom det
gamle og det nye arkets senter skrives angre-sloten ikke i det hele tatt, og en
gammel slot slettes — toasten er den eneste veien til `angre()`, så en skjult
slot ville vært megabyte ingen kan nå.

---

## 2026-09-12 — v7.8.2: kirkegård blir et eget kartlag, og Fritt lende-knappen følger tekststørrelsen

Østenstad kirkegård i Asker sto på arket uten verken markering eller bakgrunn:
ingen kode plukket opp OSMs gravplass-flate, og `landuse=grass` under den gjorde
den til åpen mark. Gravplass er nå kode 516 — en Norge-spesifikk utvidelse, for
ISOM 2017-2 har ingen (orienteringsløp går ikke der) mens norske turkart alltid
har hatt den. Konvensjonen er kartverkets: en dempet grågrønn flate med et
glissent kors-raster, ikke bare en flate — en flate alene leses som en park, og
halvparten av gravplassene i OSM mangler `name`, så navnet kan ikke bære
symbolikken. Begge OSM-taggene hentes (`landuse=cemetery` er dagens standard,
`amenity=grave_yard` det eldre for gravplassen som hører til en kirke), på way og
relation, og klassifiseringen står FØR idrettsanlegg og bygg slik at en flate som
også bærer `leisure=park` fortsatt blir gravplass. Laget er delt av alle
kartstiler og Fritt lende uten et eneste nytt kallested — `kartStiler` bygger
hvert sett som en unntaks-liste og `frittLende` avleder sitt fra orienterings-
stilen — og det er default PÅ. Alle elleve temaer har fått sin egen bunn og sine
egne kors. Merk at eksisterende lagrede kart bærer ferdig rendret SVG:
gravplassen dukker opp på kart bygget etter denne versjonen.

Mens mønsteret kom på plass ble en felle i pinch-fallbacken lukket samtidig:
under gest byttes mønsteret til flat farge for ytelsens skyld, og den fargen ble
lest rett fra katalogens bakte bunn. Den går nå gjennom mønsterets egen
tema-variabel, så et mørkt tema ikke blinker en lys bunn i 200 millisekunder per
gest. For dagens mønstre er endringen byte-identisk; det er kirkegården som
trengte veien.

Og i Fritt lende følger hovedknappen nå tekststørrelsen. Den var modusens eneste
flate som ikke gjorde det — linjalen, boblen, meldingen og angre-toasten bar alle
viewets `zoom` — så ved 200 % vokste alt rundt knappen mens knappen selv ble
stående igjen som den minste tingen på skjermen. Her skal koordinaten ikke deles
på skalaen slik hamburgeren gjør: den er `absolute` med Tailwind-avstander som
skalerer sammen med knappen, så marg og knapp vokser i takt og boblas trekant
peker fortsatt på knappens midte.

---

## 2026-09-12 — v7.8.1: kartnavnet fyller stripa, og tre ting om tekststørrelse

Kartnavnet i topprada sto på `max-w-[42%]` — under halvparten av den ledige
plassen mellom hamburgeren og søket — så «Skålsjøen, Lørenskog (Skålsjøhytta)»
ble klippet til «Skålsjøen, L…» med tomrom på begge sider. Navnet ligger nå i en
`flex-1`-innpakning som spenner hele stripa, med `gap-2` på rada som eneste
luftkilde, mens pilla fortsatt vokser bare til sitt eget innhold. Rename-arket
har fått tekststørrelse-knappen alle andre paneler har, og følger den etter
SkuffHeaders regel: tittel, tekstfelt og Avbryt/Lagre zoomes, mens A-knappen og
X-en beholder sine 32 px. Og den valgte halvdelen av Skarp/Mjuk-pilla fikk
endelig den hvite skriften den alltid skulle hatt — `.knott-pille__pa` er
(0,1,0) og tapte mot `.knott-pille button` (0,1,1), så i lyst tema sto mørk
ink-tekst på mørkegrønt, mens mørkt tema skjulte feilen fordi ink-2 der er lys
fra før.

---

## 2026-09-12 — v7.8.0: snarvei-skuffa fikk et tredje nivå — strek og relieff

Snarvei-raden hadde to stillinger: sammenlagt, og utfoldet med «Sorter snarveier» under. Nå har den tre, som infopanelet: et nytt drag ned fra den utfoldede raden avdekker de to knottene man faktisk rører mens man går — strektykkelse og relieff — med en liten pille for skarpt (vektor) mot mjukt (bilde). Etiketten står OVER skyveknappen og verdien på samme linje som den, fordi en etikett ved siden av en slider er det første som brekker ved 200 % tekst.

Dette er en SNARVEI til Kartstil-fana, ikke en andre bolig for den. Strek og relieff flyttet ut av raden i v7.4.0 nettopp fordi kartets uttrykk ikke skal stilles inn to steder, og den beslutningen står: fana eier fortsatt per-element-strek, forklaringene, «angi som standard» og «nullstill». Her står bare de to grov-knottene — og til forskjell fra v7.0.0-pillene er de ikke blandet INN blant funksjonene, de bor bak et eget drag og koster ingen kartflate før man har dratt to ganger. «Sorter snarveier» toner ut med det samme draget som toner panelet inn: den handler om raden, knottene om kartet, og en knapp som blir stående under et panel den ikke hører til leses som en del av det.

Ned åpner ETT nivå, opp minimerer i ett steg — en bevisst asymmetri, og den samme man kjenner fra et hvilket som helst ark man drar fram: å åpne er et valg man tar ett hakk om gangen og ser resultatet av, mens å legge sammen er å bli ferdig, og da skal man ikke måtte dra to ganger for å få kartet tilbake. Regelen er ren og enhetstestet (`draSpenn`), og spennet klemmes MENS fingeren er nede: et langt sveip ned fra sammenlagt stopper på nivå 1 og viser at det stopper der, i stedet for å overraske ved slipp. Relieff-slideren er den ene skyven der «0» må bety AV, og den skriver derfor både det globale trinnet og kartets av/på-bryter — ellers ville den som hadde skrudd relieffet av i fana dratt slideren opp uten å se noe skje.

---

## 2026-09-12 — v7.7.15: røyktestens ekte kart kom aldri fram til delene

Delingen av røyktesten i v7.7.12 la kart-byggingen i en egen forjobb som kjører `--lagkart` ALENE — ingen `npm run build`, altså ingen `dist/`. Men byggestien i `byggEkteKart` kopierte kartet til `dist/maps/vardasen.svg` uten å lage katalogen først; bare cache-stien gjorde det. Resultatet var `ENOENT` rett etter et vellykket bygg, `har=0`, og alle tre delene som kjørte på demo-kartet med de 22 `krever: 'ektekart'`-sjekkene hoppet over.

Feilmodusen er den stille sorten: byggingen lykkes, kartet er riktig (670 kB, konturer 49–348 m), og det eneste sporet er en advarsel midt i en logg ingen leser — jobben er grønn. Og den traff bare ved cache-BOM, altså nøyaktig på de PR-ene som endrer kart-pipelinen og dermed trenger sjekkene mest; en PR som ikke rører pipelinen treffer cachen og går den stien som virker. Én linje `mkdirSync`, og en kommentar som sier hvorfor katalogen ikke kan antas.

---

## 2026-09-12 — v7.7.14: kortere vei til første kart

Tolv tiltak fra ytelsesanalysen, i rekkefølgen eieren satte. Ingen av dem endrer hva kartet VISER; de endrer hva vi venter på.

**Kritisk sti.** Terreng-først-previewen bygges nå fra probe-DEM-et og ikke fra kjerne-DEM-et. Kjernen venter på kyst-signalet og deretter på en ny WCS-henting i 5/10 m — opptil 4 MB — så «terrenget straks» kom på et kystkart først etter to rundturer til. Kystlinje-proben (~200 B) fyres ved t = 0 i stedet for etter probe-DEM-et; DEM-havflaten er fortsatt et krav, den er bare ikke lenger en startport, og Sjøkart gates på samme promise og starter derfor like tidlig. MapView-chunken (439 kB, 133 kB gzippet) forhåndslastes idet byggingen starter — den lastes ellers først ved `router.push`, altså rett foran det første kartet på første besøk eller etter en ny service-worker-versjon. Og sekundærkildene — Sjøkart, kulturminner, Turrutebasen, N50-sti og N50-areal — er tatt av full-byggets kritiske sti: de får et restbudsjett på fem sekunder målt fra at OSM, DEM og vann er inne. De fyres alle ved t = 0, så når budsjettet starter har de allerede hatt hele Overpass-tida på seg; det biter bare når en tjeneste henger, og det var nettopp der én treg tredjepart holdt hele kartet.

**Ett kart, én worker.** `buildSvgClient` er skrevet om til en ØKT: én worker for hele byggingen i stedet for én per kall. Terreng-først bygger samme ark to ganger, og det kostet to struktur-kloner av DEM-et og to komplette kontur-, stup- og topp-pass over et rutenett som ikke hadde endret seg. Workeren holder nå DEM-et og det DEM-avledede resultatet mellom kallene, og gjenbruken er kallerens beslutning — den vet om kyst-oppgraderingen eller Terrarium-fyllet byttet ut DEM-et. Nedskaleringen og pakkingen av lagrings-DEM-et (`downsampleDem` + `packDem` + `findHighestPoint`) er flyttet inn i workeren og transfereres tilbake i stedet for å kopieres. To unødvendige kopier i konturpasset er også borte: `fillNoData` teller før den kopierer (full WCS-dekning er normaltilfellet, og da var hele kopien bortkastet), og `buildContours` sendte rutenettet gjennom en `Array.from` med begrunnelsen «d3-contour krever Array» — det gjør den ikke. Kontur-utfallet er verifisert byte-identisk før og etter.

**Entryen ligger i minnet.** Kart-entryen var ferdig i minnet når byggingen var over, men MapView leste den ut av IndexedDB igjen, og finalize en gang til — to runder med strukturert kloning av en 1–5 MB SVG-streng og et DEM-buffer for data vi nettopp hadde. Et register med ÉN plass leverer den én gang til `loadMap`; alt annet (gjenåpning, nabofliser, et bygg brukeren navigerte vekk fra) går som før mot IndexedDB.

**Nett-hygiene.** Overpass-kappløpet avgjør vinneren på svar-hodene og avbryter de to taperne der, i stedet for å la alle tre strømme 0,4–5 MB hver før `Promise.any` over `res.json()` kåret en vinner. DEM-hedgen måles på tid til første byte: et stort kyst-DEM bruker lett mer enn fire sekunder bare på kroppen, så med det gamle målet fyrte fallback-endepunktet alltid på nøyaktig de hentingene som var dyrest fra før. NVE Innsjødatabasen ble spurt TO ganger per bygg — `query` og `identify` mot samme server — og identify-svaret ble kastet der query hadde dekning; identify er nå en ekte fallback som bare fyres når query kom tomhendt tilbake, og query ber om de to feltene vi faktisk leser i stedet for hele attributt-tabellen. Til sist caches N50-flisene av service workeren: de er opptil 2,4 MB hver, et 10 km-kart bruker ~3 % av det det laster ned, og GitHub Pages' ti minutters max-age gjorde at neste kart i samme område lastet dem om igjen. De ligger i en uversjonert cache — en deploy skal ikke koste brukeren 100+ MB — og invalideres i stedet på URL-en: klienten henger en manifest-hash på hver flis, så en ny bake er en cache-bom og ikke et gammelt svar.

Rekkefølge-punkt 7 (rasterisert bakgrunn) er forkastet: turkartet er ren SVG, «genetisk» og med vilje.

---

## 2026-09-12 — v7.7.13: død og sovende kode ut av kart-pipelinen

Ryddesteget før ytelsesarbeidet: alt som ikke lenger kalles, og alt som bare kunne nås gjennom en ekvidistanse appen ikke lar deg velge, er borte. Ingenting her lå på kritisk sti — det sto i veien for å lese pipelinen.

Død kode: `waterMaskFromTiles.js` og `waterMaskFromWms.js` (hele moduler), `scripts/build-vardasen-stub.js`, `dem.buildHillshade` (dublett av `hillshade.js`) og `dem.contoursToSvgPaths`, `pathUtils.simplifyVW`/`generalize`, `marineTopology.clipPolygonToSea`/`multiPolygonToPathD`/`ringCentroid`, `demSampling.cropDem`/`sampleGradient`, `n50StiFetcher.fetchN50Sti`, `turrutebasenFetcher.fetchTurruter`, `n50ArealFetcher.nullstillNavnCache`, `mapBuilder.autoMapAFormat`, hillshade-opsjonene `feather`/`vignette`/`decorate` og `'opaque'`-modusen, `*_HIT`-varianten i `stedsmerkeAnimation.js` (en rest etter CurveInvaders), og `knownArea`/`KNOWN_AREAS`/`useReal` i `demFetcher.js` — `fetchDEM` mistet samtidig sitt ubrukte `bbox`-argument. `DEM_TILE_CACHE_ENABLED` var konstant `true`, så AV-grenen og `fetchDEM`-importen i `createMapFlow.js` gikk med den, og `n50ArealStatus` ble sendt inn til `buildSvg` uten at `mapBuilder` noen gang leste den. De fire `buildSvg`-opsjonene ingen kaller varierte (`includeCliffs`, `includeKnauser`, `includeBuildingMass`, `skipContoursIfSynthetic`) er fjernet med grenene sine; den siste er nå oppførselen uansett, altså at et syntetisk DEM aldri får sette kurver på et kart.

Sovende kode: gyldige ekvidistanser er 10/20/25/50 (`equidistanceRules.js`), Fritt lende er 10 og MCP håndhever minimum — så alt som krevde ≤ 5 m var uoppnåelig. Ut går fin-DEM-trappa (`fineDemResFor`, `FINE_DEM_STEPS_M`, `fineInlandTargetResM`) og 10 m-grenen i `demProbeOpplosning`, som nå bare svarer 20 m med mindre kalleren overstyrer — `overstyring`-stien står, den er Fritt lendes. Knaus-deteksjonen (`detectKnauser` + `computeTPI`, som ingen andre brukte) krevde `contourIntervalM === 5` og er borte sammen med knaus-laget i `mapBuilder`; brukerens egne knaus-annoteringer er en annen ting og er urørt. Den gaussiske konturglattingen i `mapBuilder` krevde DEM ≤ 3,5 m, som kyst-oppgraderingen aldri kommer under — `smoothGridGaussian` selv blir stående, for 3D-kurvene (`tour3d/contourLines.js`) bruker den med 15 m. Eldre lagrede kart kan bære 5 m i `meta.equidistance`; de klemmes nå til minst 10 der de leses inn i et nytt bygg (`useMapExtend`), så ingen gren trengs for dem.

---

## 2026-09-11 — v7.7.12: røyktesten delt på tre, og to ekte feil kom ut av delingen

Røyktesten var PR-enes lange steg: 65 sjekker etter hverandre i én nettleser, oppe i ti minutter, og lista vokser med hver leveranse fordi regelen er én ny sjekk per uttrekk fra MapView. Nå kjører den i tre parallelle jobber bak en forjobb som bygger Vardåsen-arket ÉN gang og sender det videre — ingen sjekk er fjernet, og en ny sjekk er fortsatt bare en oppføring i `SJEKKER`. Fordelingen er rundgang og ikke sammenhengende blokker, og det er målt: de elleve 3D-sjekkene sto for 282 av 508 sekunder, de ligger etter hverandre i lista, og tre sammenhengende tredjedeler ville lagt hele klyngen i én jobb som var nesten like treg som før.

Delingen hviler på kontrakten om at hver sjekk skal forlate appen i nøytral tilstand, og den er dermed den første håndhevingen den regelen har hatt — den fant to ekte feil med en gang. Ventingen på et ferdig kart bodde i den første sjekken, og alle de andre arvet den ved å ligge bak den; del 3 startet derfor på et halvferdig kart, så kjøre-løkka venter nå selv, i både delt og udelt kjøring. Og service worker-reloaden (`clients.claim()` → `controllerchange` → reload) traff midt i sjekkene: udelt gikk det bra fordi de to første sjekkene er trege nok til at reloaden skjedde i skyggen av dem, mens del 3 startet rett i vinduet og fikk et element som nettopp fantes tilbake som null. Røyktesten kjører nå med service workeren blokkert i alle kontekster — ingen sjekk måler den, og den ene som er i nærheten godtar «Kan ikke sjekke her.» som et gyldig svar.

---

## 2026-09-11 — v7.7.11: cache-actionen til v6, og proxyen får endelig en lockfil

To ryddejobber i byggeriggen, ingen av dem i appkoden. `actions/cache` går fra v4 til v6 i røyktesten: v5 flyttet actionen til Node 24-runtimen (krever runner ≥ 2.327.1, og vi står på `ubuntu-latest`), v6 la om til ESM, og ingen av dem rører `path` eller `key` — som er hele inngangsflaten vi bruker begge stedene, uten `restore-keys`. Verdt å vente på ÉN kald kjøring: om v6 leser v4-ens cache-oppføringer er ikke dokumentert, så både Chromium-cachen og Vardåsen-kartet kan bomme én gang og så fylles på nytt. Vardåsen-nøkkelen fylles uansett først fra master, som er hele grunnen til at jobben også kjører på push dit.

Og `cloudflare/proxy` får sin egen `package-lock.json`, slik `mcp-worker` og `ai-worker` allerede har. Uten den løses `wrangler: ^4.0.0` fritt ved hver CI-kjøring og hver deploy, altså en ny wrangler-versjon i produksjon uten at noe i repoet endret seg — og `versjonsdrift.mjs` så bare den deklarerte siden av den katalogen. Den deklarerte spennet står urørt; det er låsingen som manglet, ikke spennet.

---

## 2026-09-11 — v7.7.10: MCP-Workerens agents-bump, gjennom protokoll-gaten

`agents` 0.21 → 0.23, `zod` 4.4.3 → 4.6.2 og `wrangler` 4.125 → 4.131 i `cloudflare/mcp-worker`. For `0.x`-pakker er minor-feltet det brytende, så dette er to brytende hopp i den pakka som eier hele handler-valget — derfor sin egen leveranse, og derfor målt framfor lest: `createLegacyMcpHandler` finnes fortsatt i 0.23 med uendret signatur (`server`, `{ route }`), `npm run boot:workers` starter alle tre Workerne i workerd, og `npm run mcp:protokoll` går grønt gjennom initialize → tools/list → tools/call med 14 verktøy. Den siste er gaten som faktisk svarer på en zod-bump: `z.record`-feltene må fortsatt serialiseres som objekt-skjema, og et ugyldig argument må fortsatt avvises — begge deler sjekkes eksplisitt. Bumpen lukker samtidig versjonsdriften mot `ai-worker`, som lå på wrangler 4.130 mens MCP-Workeren sto på 4.125. Notatet i CLAUDE.md er utvidet med at stien har en utløpsdato: agents 0.23 sier at SDK v1-serveren inn i `createMcpHandler` fjernes i neste major, og `createLegacyMcpHandler` står igjen som den midlertidige veien — ikke et sted å bli, men heller ikke et navnebytte som haster, siden det er registreringen av hvert verktøy som må skrives om.

---

## 2026-09-11 — v7.7.9: patch og minor i nettleser-treet tatt inn, det brytende holdt igjen

Rot-treets oppdateringer innenfor deklarerte spenn er tatt inn selv, slik CLAUDE.md foreskriver framfor å merge Dependabot rått: vue 3.5.41 → 3.5.42, vue-router 5.2.0 → 5.3.1, @napi-rs/canvas 1.0.7 → 1.0.9, playwright 1.62.1 → 1.63.0 og vite 8.2.2 → 8.3.0. To av robotens PR-er (#305 vue-router, #306 @napi-rs/canvas) var allerede oppfylt av treet og lukkes som superseded. Det som IKKE er med er like bevisst: three 0.185 → 0.186 og `agents` 0.21 → 0.23 ser ut som minor, men for `0.x`-pakker er minor-feltet det brytende — `agents` bærer dessuten hele MCP-Workerens handler-valg og skal gjennom `mcp:protokoll`-gaten i sin egen leveranse — og vitest 5 og actions/cache v4 → v6 er ekte majors, som CLAUDE.md vil ha alene fordi det er de som trenger en ekte gjennomgang. Lockfila er verifisert i begge retninger etter v7.7.8: ingen `version`-felt i utakt med sin egen `resolved`-URL, og alle 43 plattform-spesifikke valgfrie binærene står igjen, så fila installerer fortsatt på annet enn en Linux-runner.

---

## 2026-09-11 — v7.7.8: lockfilas tretten gale versjonsfelt, rettet kirurgisk

Tretten noder i rot-lockfila sto med appens egen versjon fra den gang (`3.0.17`) i stedet for pakkas — restene av en global søk-og-erstatt under en versjons-bump, som traff nettopp de pakkene hvis ekte versjon begynner på `3.0.`. Installasjonen var aldri gal, for npm installerer fra `resolved` + `integrity`, men `audit`, `outdated` og dedupe leser `version`, og feltet er trolig kilden til de sporadiske 400-ene («Invalid package tree») fra audit-endepunktet. Notatet i CLAUDE.md sa fem noder og foreskrev `rm package-lock.json && npm install`; begge deler var feil. Oppskriften fikser ingenting og gjør skade: npm skriver en skjult lockfile i `node_modules/` som bar samme korrupsjon, og med den på plass tar npm en snarvei forbi hele registeroppslaget — den nye fila fikk de gale tallene tilbake og mistet i tillegg 52 noder, nemlig hver plattform-spesifikke valgfrie binær, altså en lockfile som ikke installerer på annet enn en Linux-runner. Rettingen er i stedet kirurgisk: feltet satt fra pakkas egen `package.json` på disk, med versjonen i `resolved`-URL-en som påkrevd kryssjekk, og en diff på nøyaktig 13 linjer og ingenting annet. `npm ci` gjenskaper treet uendret, og notatet i CLAUDE.md er rettet med målingene bak seg.

---

## 2026-09-11 — v7.7.7: gh-pages har én commit, ikke 434

Deploy-grenen bygget seg opp med en vanlig commit per bake, og etter v5.26.0 bar hver av dem et helt `dist/` med 117 MB fliser i seg — 434 utgaver av nettstedet lagret for alltid, uten at én av dem hadde verdi. Innholdet er ren generert output som kan bakes på nytt fra master når som helst. `build-vardasen-map.yml` lager nå en foreldreløs commit og force-pusher, så grenen alltid er nøyaktig én utgave. To ting følger, og begge er lette å «rette» tilbake i god tro: den henter bevisst ikke gh-pages først — halve gevinsten er at runneren slipper å laste ned en historikk vi er i ferd med å kaste — og «ingen endringer i dist» er borte som begrep, siden det uten en forelder ikke finnes noe å diffe mot, og sjekken uansett aldri hadde noe å spare fordi hver PR bumper `CACHE_VERSION` i `sw.js`. Dette var den første av de to ryddejobbene i CLAUDE.md; den andre — flis-blobbene i masters egen historikk, 223 MB pack — står fortsatt igjen som en egen, bevisst operasjon.

---

## 2026-09-11 — v7.7.6: kompasset og Lende-FAB-en deler bunnlinje

De to bunnhjørnene svarte på hver sin regel: Lende-FAB-en gikk gjennom
`useFloatAboveSheets` og løftet seg over et minimert bunn-ark, mens linjalen og
kompasset sto på en fast `bottom` og ble liggende halvt bak arket — og i
medium/maksimert ark forsvant FAB-en mens kompasset ble stående. Nå mates begge
fra ÉN `useFloatAboveSheets` i MapView (`bunnFloat`/`bunnSkjult`), så de deler
bunnlinje i ro, løftes likt over en peek og skjules samtidig; én instans og ikke
to, nettopp for at de ikke skal kunne drifte fra hverandre. Målingen avdekket
samtidig en ekte feil ved 200 % tekst: `zoom` lå på den PLASSERTE boksen i
FabCluster, og `zoom` skalerer et elements egne offsets — `bottom: 12px` ble
24 px, og den dokkede verdien over et ark ble dobbelt så høy. Zoomen er flyttet
til en indre boks forankret i hjørnet, så plasseringen står i ekte skjermpiksler.
Bryteren «Vis navn når minimert» er fjernet i samme slengen: snarvei-navnene står
alltid, og den smale celle-varianten er borte. Sorteringsknappen heter nå
«Sorter snarveier»: plassen ved siden av ble ledig da bryteren gikk, og
«Sorter» alene sto uten et objekt. En ny røyk-sjekk måler bunnlinja
ved 100 % og 200 % i alle tre ark-tilstandene, og er verifisert rød i begge
retningene den kan brekke.

---

## 2026-09-11 — v7.7.5: kanten rundt snarveien står alltid

Den stiplede kanten i sorterings-modus ble borte i nederste rad igjen ved 150 %
og 200 % tekst, og v7.7.4-fiksen — seks piksler luft lagt på i modusbyttet —
kunne ikke holde: den dekket over symptomet og ikke årsaken. Årsaken er at cella
VOKSTE av kanten sin. Bredden er kolonnens og lot seg holde i ro med
`box-sizing`, men høyden er innholdets med `min-height` som gulv, og der legger
en border seg på toppen: to piksler per rad, ganget med cellenes `zoom`. Målt i
Chromium på 412 px ble gitteret dermed 2 px for lavt for sitt eget innhold ved
100 %, 4 px ved 150 % og 12 px ved 200 % — og det klipper. Det forklarer også
hvorfor den «rettet seg selv» av en tur innom en annen tekststørrelse: en
ommåling leste da den kantede cella.

Kanten står nå ton i ton på hver snarvei i alle moduser, og sorteringen bytter
bare type og farge på den. Da er cella like stor hele veien, det finnes ingen
vekst å kompensere for, og gitteret er polstret likt på alle fire sider i stedet
for å få et tillegg i det man trykker «Sorter». Røyk-sjekken for lufta under
siste rad målte bare standard tekststørrelse, altså nøyaktig den skalaen feilen
var minst i; den måles nå også ved 200 %.

---

## 2026-09-11 — v7.7.4: den stiplede kanten er hel hele veien rundt

I sorterings-modus får hver celle en stiplet kant, og den nederste streken i
siste rad var borte. Den var ikke borte — den lå under footeren. Gitteret har
polstring på tre sider og ingen under, fordi lufta der normalt er håndtakets
egen; cellene har bare en flate, så det har aldri vært noe å se helt ute ved
kanten. Kanten tegnes på cella, altså nøyaktig der gitteret klipper
(`overflow: hidden`). Målt i Chromium sto nederste celle faktisk 2 px utenfor
klippekanten — den åpne høyden leses som `offsetHeight`, et heltall der
layouten er brøk — så det var ikke bare streken som lå utenfor. Sorterings-
modus legger nå seks piksler under siste rad og samme tall på gitterets høyde,
altså 4 px synlig luft. Da trengs ingen ny måling ved modusbyttet, som ville
gitt et blink i det man trykker «Sorter» og blendet cella man har fokus på.
Røyk-sjekken for sorteringen måler nå den lufta.

---

## 2026-09-11 — v7.7.3: snakkebobla på Lende-FAB-en er tegnet om

Chat-ikonet var utydelig og sto skjevt i den runde knappen, og begge deler var
geometri. Bobla var en sirkel med en lang hale ned mot venstre, og halen dro
tyngdepunktet med seg: målt i Chromium lå glyfen på y 6,98…21,5 i 24-boksen,
altså med midtpunktet 2,24 px under boksens eget. Knappen midtstiller
ikon-boksen og ikke tegningen inni den, så den skjevheten er nøyaktig den man
ser — og FAB-en zoomer hele knappen, så på 200 % tekst er den 4,5 px. Prikkene
var dessuten r 0,7, altså 1,4 px brede ved 24 px mot en 2 px strek rundt seg.
Bobla er nå en avrundet boks med hale, symmetrisk om 12/12 i viewBoxen, og
prikkene er r 1,1 plassert i boblas eget midtfelt framfor i glyfens — halen
hører til formen, ikke til teksten. Røyk-sjekken for FAB-en måler nå blekkets
avstand fra knappens midte, så en glyf med tyngdepunktet på avveie ikke kan
snike seg inn igjen.

---

## 2026-09-11 — v7.7.2: toastene får hele bredden, og krysset følger teksten

GPS-toasten, kulturminne-toasten og «Tegner inn stier»-chipen satt alle i samme
felle som snarvei-raden gikk i (v6.6.1): et absolutt plassert element med
`left: 50%` og `right: auto` får bare avstanden fra `left` til høyrekanten som
tilgjengelig bredde — 180 px på en 360 px-skjerm — og transformen som midtstiller
det etterpå gir ingenting tilbake. De brøt derfor til flere linjer med god plass
på begge sider. Alle tre henger nå i det samme full-bredde-båndet snarvei-raden
bruker, med `justify-center` og et bredde-tak som følger tekstskalaen. Toasten om
mange kulturminner er samtidig flyttet fra venstrekanten til midten: den har
ingen knapp man skal treffe, den er en melding man bare leser, og da er midten
der øyet allerede er. Reparasjons-bannerne står igjen til venstre, for de bærer
en handling og hører sammen med resten av venstresida. Lukke-krysset i alle
bannerne i `MapStatusOverlays` skalerer nå med tekststørrelsen: 24 px er under
44 px-målet i utgangspunktet, og den som skrur teksten til 200 % gjør det
nettopp fordi små mål er vanskelige — det var bare trygt å la det stå fast så
lenge boksene var klemt inn på halve skjermen. Måleboksens X i `MapModeChips` er
urørt; den bor i en boks som er ankret i hjørnet og ikke i et bånd. Én ny
røyk-sjekk måler båndet, midtstillingen og kryss-veksten i en egen
Chromium-kontekst uten posisjons-tillatelse.

---

## 2026-09-11 — v7.7.1: Navne-bryteren står ved siden av «Sorter», utenfor boksen

«Vis navn når minimert» fulgte med inn i sorterings-footeren da panelet ble
slettet, og det var feil plass: å skru navnene av er ingen sorterings-handling —
man vil ha en tettere rad — så veien dit gikk gjennom en modus man ikke hadde
noe å gjøre i. Bryteren står nå utenfor den svarte boksen, ved siden av
«Sorter», som er kortet ned fra «Sorter snarveier»: begge er knotter som handler
om RADEN og ikke om kartet, begge avdekkes av samme drag. Ute i det fri bærer
bryteren et ekte spor — inne i boksen var «på» allerede en aksentgrønn flate,
men ved siden av en knapp som bare GJØR noe er forskjellen på en av/på og en
handling ellers bare en farge man må ha sett før. Begge knottene er SKJULT i
sorterings-modus: der er hver celle et objekt man flytter, og en bryter som
endrer cellehøyden midt i et drag er en form som skifter under fingeren.

---

## 2026-09-11 — v7.7.0: Snarveiene sorteres i raden, ikke i et panel

«Sorter snarveier» åpnet en skuff med en liste: ni rader med et grep og to
pil-knapper, altså en modell av raden man nettopp sto i. Man sorterte én ting
mens man så på en annen, og det ene spørsmålet sorteringen finnes for — hva
havner bak håndtaket på MIN skjerm? — kunne lista per konstruksjon ikke svare
på, for den kjenner verken kolonnetallet eller hvor raden brytes. Nå flyttes
knappene der de står, i det ekte gitteret: knappen starter en sorterings-modus i
raden selv, cella man drar følger fingeren, naboene glir til side og viser hvor
den lander, og et stiplet spøkelse blir igjen der den lå. Panelet er slettet, og
«Vis navn når minimert» og «Tilbakestill» fulgte med inn i radens egen footer,
der håndtaket står ellers.

Det er en MODUS og ikke en alltid-på-gest, og det er ikke forsiktighet:
gripeflata er hele pilla siden v7.6.0, så et sveip ned hvor som helst i boksen
åpner skuffa — den flata kan ikke også bety «løft denne knappen». Sammenlagt er
raden dessuten klippet, så en alltid-på-sortering ville latt deg dra mot celler
du ikke kan se. Modusen låser raden åpen, slipper pille-draget og lar cellene
overta det. Tre veier fører til en flytting, og de dekker hver sin sperre: dra
cella dit den skal, trykk én celle og så plassen den skal til (SC 2.5.7 — det
var panelets opp/ned-knapper som bar det kravet, og et tastatur-alternativ
dekker det ikke), eller flytt den fokuserte cella med piltastene, der fokus
følger med til den nye plassen (SC 2.1.1). «Ferdig» legger raden sammen igjen,
så man ser resultatet. Raden sorterer bare det den VISER, så den nye rekkefølgen
flettes inn i den lagrede: på et demokart står Annotering og Sporing utenfor
raden og beholder plassen sin uten å kunne flyttes der. Og målingen ser nå
SETTET av snarveier og ikke rekkefølgen: en ommåling er en skjult passering der
raden står usynlig, og den blendet cella man nettopp flyttet — fokus falt til
bunns for hvert piltast-hakk.

---

## 2026-09-11 — v7.6.1: Toastene og bannerne på kartet følger tekststørrelsen

Tekstskalaen fra hovedmenyen nådde snarveiene, kartnavnet, linjalen og de faste
ikonene i v7.6.0, men ikke det som faktisk BÆRER en beskjed: «N arkeologiske
kulturminner i dette utsnittet», «Tegner inn stier og detaljer …», måleboksens
grønne readout og GPS-feilen som sier at posisjonen er avslått. De er de eneste
flatene i appen der teksten er hele innholdet, og de sto på 11–12 px uansett hva
brukeren hadde valgt. Nå følger de skalaen — i MapStatusOverlays (lasting,
last-feil, kulturminne-toasten, posisjonsfeil, utenfor-kartet, detalj-feil,
ufullstendig kart, mosaikk-hull, firkant-tilbudet, lav nøyaktighet), i
MapModeChips (auto-kart-toast, detalj-chip, highlight, annotering, måling,
stifinner, følg rute, nærhetsvarsel) og i MapViews egne bygge-chip, knott-hint
og 3D-feil.

Zoomen settes på TEKSTEN og aldri på boksen, som i SkuffHeader: polstringen og
lukke-krysset skal bli stående, ellers dyttes X-en ut av skjermen ved 200 % og
beskjeden blir umulig å bli kvitt. Knappetekstene («Prøv igjen», «Fullfør
kartet», «Fyll hullene») ligger i en egen zoomet span inni knappen, så knappen
vokser i høyde uten å sprenge bredden. Og prosent-takene på bredden — 55 % for
måleboksen, 60 % for nærhetsvarselet, 70 % for stifinneren, 85 % for toastene —
følger nå skalaen med 92 % som tak (`maksBredde`): et fast tak ville presset
«1,23 km» over to linjer ved 200 %, altså nøyaktig den lesbarheten skalaen
finnes for.

---

## 2026-09-11 — v7.6.0: Snarveiene har navn, «Valg» er en av dem, og ikonene følger tekststørrelsen

Snarvei-navnene sto skjult sammenlagt og kom fram med draget; det er snudd. Gevinsten var
fjorten piksler på en rad som uansett bare er én rad sammenlagt, og prisen var at ikonene
måtte bære betydningen alene — en linjal med to prikker og en åttekant med streker gjør ikke
det. Navnene står nå alltid, i kortform (GPS, Sti, Mål, Merk, Spor) fordi alle cellene er like
brede og det lengste ordet koster for alle; `aria` bærer fortsatt det fulle navnet. Den som HAR
lært ikonene får pikslene tilbake med «Vis navn når minimert», øverst i Sorter-panelet: av
krymper cella til ikon-høyde sammenlagt, og navnene vokser fram sammen med de nye radene når
man drar. Gripeflata er dessuten hele pilla og ikke bare håndtaket — et sveip ned hvor som
helst i raden åpner den, og en slop skiller draget fra trykket på snarveien man tok tak i.

Tannhjulet i topprada er borte. Innstillingene er en snarvei igjen, sist i rekkefølgen, og
skuffa heter «Valg» hele veien — i raden, i `aria` og i overskriften. Det som står igjen av
faste runde knapper er hamburgeren, søket og Lende-chatten, og alle tre følger nå hovedmenyens
100/125/150/200: et ikon leses som tekst, og den som skrur opp fordi etikettene er for små
trenger også en større trykkflate. Overlay-slottene i `style.css` er uttrykt som avstand fra
knapperada og ganger med den nye `--ui-skala`, ellers ville raden lagt seg oppå baren ved
200 %. Lende-knappen har byttet logoen mot en snakkeboble — uten knotter ER den chatten, og
logoen sa «hjem». Kompassnåla har flyttet til raden over linjalen og deler venstrekant med
den, slik at linjalen står helt ute til venstre: begge skalerer nå, og side om side ville de
spist bredden av hverandre. Meterangivelsen vokser med teksten, ODbL-kreditten ikke.

---

## 2026-09-11 — v7.5.0: Snarvei-raden er et gitter, og håndtaket er et ekte drag

Snarvei-raden var en flex-rad som målte hver knapp for seg. To ting fulgte av det, og begge ble meldt fra felt: antallet per linje endret seg med tilstanden — sju ikoner sammenlagt, fire med etikett utfoldet — så raden så ut til å stokke om på seg selv, og knappene var ulikt brede, fordi hver av dem var så bred som ordet sitt. Nå er det ett gitter med faste, like kolonner. Kolonnetallet regnes av den bredeste cella, altså den med etikett, og er det samme i begge tilstandene. Sammenlagt vises første rad; draget avdekker resten.

Draget følger fingeren hele veien. Håndtaket satte før bare en av/på, så raden hoppet mellom to former; nå vokser høyden kontinuerlig, etikettene toner inn med den, og de neste radene glir opp fra kanten. På slipp dokker skuffa til nærmeste ende med appens vanlige fjærkurve, og «nærmeste» er `pickSnapTarget` fra useDraggableDrawer — samme retnings-baserte regel som hvert bunn-ark i appen, så et svakt drag i én retning committer og man må ikke forbi midtpunktet. Følger alle snarveiene på én rad er vokse-rommet bare de fire pikslene etiketten legger på, og et 1:1-drag ville vært over før man merket at man dro; divisoren er derfor det største av vokse-rommet og 72 px.

Et klikk på håndtaket gjør ingenting. Et lite drag og et tapp gjorde helt ulike ting på samme piksel. Piltastene står igjen — de er ikke et klikk, og uten dem finnes skuffa ikke for den som betjener appen fra tastatur.

Hver snarvei har fått sin egen mørkegrå flate. Fram til nå var flata usynlig til man holdt musa over: knappene fløt som løse ikoner i én svart boks, og bare den aktive posisjonen hadde en form. Nå har alle den samme, med samme avrunding og samme størrelse — og «på» er en farge-forskjell, ikke forskjellen på å ha en flate og ikke ha en.

Til slutt har dra-håndtaket samme luft rundt seg overalt. Eieren hadde snarvei-skuffa og punkt-arket åpne samtidig og så at de ikke matchet. Verdien er nå lik over og under (12 px) i alle fem arkene, så «lufta rundt håndtaket» er ett tall enten arket henger fra toppen eller fra bunnen.

To ting i målingen er verdt å kjenne igjen. Høydene MÅ leses med `height: auto`: et gitter med fast høyde sizer radsporet etter containeren, og med `align-self: stretch` blir cella nøyaktig så høy som sporet — første utgave leste 50 px i begge tilstandene, så skuffa hadde null å dra i. Og den sammenlagte høyden kan ikke leses av gitteret i det hele tatt: med `height: auto` står alle radene der, så den regnes av første celle pluss topp-polstringen.

---

## 2026-09-10 — v7.4.0: Padling kan velges, øyene er tilbake, og snarvei-raden har fått et håndtak

Kartstilen «Padling» kunne ikke velges. Et trykk satte lagene — bryggene kom fram — og stoppet der: temaet skiftet ikke, og knappen ble aldri grønn. Årsaken var et kast, ikke en manglende linje. `applyDepthLayer` satte dybde-laget inn foran `svg.querySelector('[data-label]')`, og på et ekte kart er den første `[data-label]` en NESTET node: `<g data-label="kontur-tall">` ligger inne i `<g data-layer="kontur">`. `insertBefore` svarer `NotFoundError` på en node som ikke er barn, og kastet drepte hele `applyLayerVisibility` — som kalles FØR `setMapTheme` i `bruksKartStil`. Padling er den eneste kartstilen som slår på `dybde`, og feilen krevde i tillegg et kart med Sjøkart-detaljlag, så den traff bare kystkart. Ankeret er nå en egen, testet funksjon som lander rett etter siste vann-gruppe og garantert er et direkte barn. Nøyaktig samme felle som fredet-kulturminne-laget gikk i.

Øyene forsvant når man valgte en Stemning, og innsjøen ble heldekkende. Naturreservat-overlayen (ISOM 520) males ETTER vann, og katalogen gir den derfor alfa — men alle seks monokrom-temaene overstyrte den med et OPAKT hex. Resultatet var at hele verneområdet ble malt over med én flat farge: innsjøen, øy-hullene og strandlinja med. Det ble målt på Nesøytjern i Asker, der diagnose-modus viste at øya var ett lag mens vannet rundt var to. Vasken er nå temaets egen 520-KANT med alfa — kanten er allerede valgt for å leses på det temaet, og ramme og vask i samme blekk leses som ett merke — og en test holder alfaen på plass i alle temaer.

Snarvei-radens «Mer / Mindre» var en knapp med ikon og etikett i SAMME flex-rad som funksjonene: formet som en snarvei, plassert som en snarvei, men den eneste knappen i raden som ikke gjorde noe med kartet. Den er byttet med appens grå drawer-håndtak, bunnplassert og midtstilt som i punkt-arket — dra ned for å folde ut alle snarveiene, dra opp for å legge sammen. Et trykk gjør det samme, så gesten aldri er eneste vei. «Sorter snarveier» er fristilt igjen: sin egen svarte, midtstilte knapp under den åpne raden, uten ikon.

Strek og relieff er flyttet dit de hører hjemme. De sto som gruppe-piller med tannhjul på linja raden åpnet, med et delt bunn-ark bak seg — altså en tredje klasse kontroll midt i en rad som ellers bare bærer FUNKSJONER, og kartets uttrykk ble stilt inn to steder. Nå er de to seksjoner nederst i Innstillinger → Kartstil, sammen med tema, lag og sti-farge. Pillene, tannhjulene, gruppe-pille-formen, knott-buen som viste nivået og hele `FabSettingsPanel` er slettet — ikke flyttet. Nivået står som et tall ved en slider i stedet for som en bue man skal tolke, og hele skalaen er synlig på én gang i stedet for ett hakk med wrap.

Til slutt følger snarveiene hovedmenyens tekststørrelse, opp til 200 %. Resten av appen har gjort det lenge; raden var det ene stedet valget ikke slo gjennom — altså nettopp den flata man leser mens man går. `zoom` settes på hver KNAPP og ikke på raden, fordi en zoomet rad også skalerer sitt eget gap og sin egen polstring, og da måles et budsjett i én enhet mot knapper i en annen. Ved 200 % får tre knapper plass på en linje i stedet for seks, og resten ligger ett drag unna — det er meningen.

---

## 2026-09-10 — v7.3.3: Ett tapp åpner Lende-chatten igjen

Chatten kunne i praksis bare åpnes med lang-trykk på telefon, og årsaken lå ikke i FAB-en: et tapp åpnet modalen som det skulle, men nettleseren sender en kompatibilitets-`click` rundt 25 ms etter `touchend`, og den traff bakteppet modalen nettopp hadde lagt under fingeren — så chatten lukket seg igjen i samme øyeblikk. Holdet virket fordi det konsumerte trykket før den klikken kunne oppstå. `AppModal` lukker nå bare når trykket BEGYNTE på bakteppet, noe som samtidig fanger et drag som starter inne i dialogen og slippes utenfor. Røyk-sjekken for FAB-en brukte musa, som ikke sender spøkelsesklikk, og sto derfor grønn hele veien; den bruker nå et ekte finger-tapp og måler at chatten fortsatt står åpen etter at klikken har vært innom.

---

## 2026-09-10 — v7.3.2: Kompassnåla fristilt fra linjalen igjen

Nåla flyttet inn i den mørke linjal-boksen i v7.3.0, og prisen var at de to måtte dele høyde: en 44 px trykkflate gjorde hele avlesningen dobbelt så høy for noe man leser i et øyekast, med en skillestrek som element nummer tre. Nåla står nå fritt på kartet igjen, på sin egen halvgjennomsiktige skive fra v6.5.67 — hvit på et lyst ark, mørkegrå på et mørkt, så kartet skinner svakt gjennom og knappen ikke blir en klistrelapp. Skiva og linjal-boksen ligger side om side med luft imellom og deler bunnlinje, og bunnen er FAB-ens egen (`safe-area-inset-bottom` + 0,75 rem) og ikke en naken `bottom-3`: ellers skiller de tre flatene langs bunnen lag med nøyaktig safe-area-en på en telefon som har en. Røyk-sjekken måler nå alle fire egenskapene — utenfor boksen, luft imellom, felles bunnlinje, rund og halvgjennomsiktig skive — siden ingen av dem gir en JS-feil når de forsvinner.

---

## 2026-09-10 — v7.3.1: Ett ark om gangen fra snarvei-radens åpen-linje

De tre panelene som åpnes fra den nederste linja i snarvei-raden — Strek, Relieff og Sorter snarveier — kunne stables oppå hverandre. Sorter-arket ryddet funksjons-skuffene, men ikke knott-panelet, og tannhjulene ryddet bare hovedmeny-skuffen: åpnet man Sorter og så Strek, ble Sorter-arket liggende under, og et hakk videre til Relieff la et tredje ark på samme z-40. X-en i det øverste avdekket da et ark man for lengst hadde gått bort fra. Knott-panelet er nå en del av `lukkFunksjonsSkuffer`, og `onSnarveiInnstilling` lukker før den åpner — så alle tre inngangene rydder det samme, i begge retninger. Ny røyk-sjekk går runden Sorter → Strek → Relieff → Sorter og krever ett ark hele veien.

---

## 2026-09-10 — v7.3.0: Alle snarveier likeverdige, kompasset ned i linjalen

Snarvei-raden hadde to klasser knapper: en fast venstregruppe med Posisjon og
«Nord» foran en skillestrek, og resten som kunne sorteres. Nå er alle
likeverdige. Posisjonen er en vanlig, sorterbar snarvei med plass #1 i
standarden — den kan altså bare havne bak «Mer» hvis brukeren selv har sortert
den dit — og kompasset har forlatt raden helt til fordel for linjal-boksen nede
til venstre, der retningen står sammen med målestokken og ikke koster radplass.
Skillestreken og målingens `fastPx`-budsjett falt bort med gruppa. Samtidig er
raden ÉN boks igjen: pillene for strek og relieff og «Sorter» sto i en egen
mørk pille under raden, og to bokser over kartet leses som to systemer — de er
nå i samme boks, skilt av en hårfin strek. Knott-hintet («Strek 0,11×») sto
sentrert under hele raden og landet dermed under Relieff når det var Strek man
hakket på; det henger nå under pilla det gjelder. Og Lende-FAB-en er en ren
chat-inngang: lang-trykk-timeren er uarmert uten knotter, så et vanlig trykk er
hele gesten.

---

## 2026-09-10 — v7.2.0: Topprada tilbake, pillene på åpen-linja, Lende-FAB-en tilbake

Felttesten av v7.0.0 og v7.1.0 svarte «for mye»: alt som kunne trykkes var flyttet inn i snarvei-raden, og resultatet ble en fire linjer høy svart boks midt over kartet — mer dekket flate enn den ene stripa som ble spart, og kartnavnet gjemt bak et nedtrekk man måtte åpne for å se hvilket kart man sto i. Topprada er derfor nøyaktig den fra v6.6.5 igjen: hamburger, kartnavn, søk og oppsett på sin egen linje over raden. Snarvei-raden er igjen bare FUNKSJONENE, med posisjon og kompassnål som en fast venstregruppe som aldri kollapser inn i «Mer» — posisjonen er den ene knappen man rekker etter mens man går. Strek og relieff er ikke funksjoner, men knotter med et nivå; de står nå som piller på linja som kommer fram når raden åpnes, ved siden av «Sorter», og et hakk på knotten lukker ikke raden, fordi hakket er noe man tar flere av. De to eksterne kartene (UT.no og Google Maps) har flyttet øverst i infopanelet, altså i panelet om nettopp det punktet de handler om. Og Lende-chatten er tilbake som FAB nede til høyre med logoen som symbol, nå med ett tapp i stedet for et lang-trykk — samme anker, samme hjørne og samme gest som i ruteplanleggeren.

---

## 2026-09-10 — v7.1.1: Skrivefeltet i chatten er full bredde, og liggende-sjekken rydder etter seg

Chattens skrivefelt delte en `flex-wrap`-rad med mikrofon- og send-knappen, med et
bredde-gulv som la knappene under feltet FØRST når de to ikke lenger fikk plass ved
siden av hverandre. Feltet er det ene man skriver i, og en halv linje av det er ikke
verdt to ikonknapper på noen skjerm — det er nå full bredde overalt, med knappene
under. Røyk-sjekken som målte nettopp den terskelen er slettet: uten en terskel er
det ingenting igjen å måle.

Liggende-sjekken pekte dessuten på feil element. Den fant navigasjonssøyla via
`aria-label^="Posisjon "`, og Posisjon-knappen flyttet inn i snarvei-raden — så
sjekken målte radens innpakning og meldte «scrollbar-width: auto» om en søyle som
sto som den skulle. Den leser nå `.nav-soyle`, altså elementet CSS-regelen under
test faktisk treffer. Og fordi kastet sto FØR restaureringen av viewporten, kjørte
hele resten av suiten på 900 × 430 etterpå; restaureringen er flyttet til `finally`.

---

## 2026-09-09 — v7.1.0: Topprada er borte, og kartet fikk plassen

Knapperaden over kartet er fjernet, og de tre tingene den bar har hver sin nye
plass. Hamburgeren er nå venstre halvdel av snarvei-radens faste gruppe, ved
siden av kompasset — de to som ikke handler om kartet, men om hvordan du ser på
det. Søket og posisjonen er blitt vanlige snarveier, plassert først i standard-
rekkefølgen fordi det er dem man rekker etter oftest, og dermed brukerens å
sortere som alt annet. Kartnavnet står på linja som kommer fram når raden åpnes,
sammen med «Sorter»: navnet er ikke noe man leser mens man går, det er noe man
slår opp, og den plassen er kartets. Hele overleggs-stabelen er flyttet 3,25 rem
opp med raden, så det som teller på tur — å se kartet så stort som mulig — har
fått igjen det baren tok. Raden skjules ikke lenger i måling, stifinner og
annotering eller mens kartet bygges; den KRYMPER til venstregruppen, dyttet mot
venstre kant der hamburgeren sto før, for en modus som tar veien ut av visningen
med seg er en blindvei. Åpen er raden tre linjer høy på en telefon og løftes
derfor over navigasjonssøyla, som ellers fanget trykkene på de nederste
snarveiene. Og den teleporterte menyknappen observerer nå hele forelderkjeden:
plassholderen er 40 × 40 px og flytter seg uten å endre størrelse, så en
observer på den alene ville aldri fyrt igjen.

---

## 2026-09-09 — v7.0.0: Lende-knappen er borte, og alt den bar er snarveier

Lende-FAB-en nede til høyre var appens siste sted der en funksjon bare fantes for den som gjettet en gest: tap på en knott ga ett hakk, lang-trykk åpnet et panel, og ingenting på skjermen sa det. Ankeret er fjernet. Strek og relieff er nå snarveier med to trykkflater i én pille — venstre halvdel er hakket, tannhjulet til høyre er panelet — og den blå og oransje ringen som viser nivået er med videre, fordi den er hele grunnen til at de to ikke bare er nok et strekikon. Chatten er en snarvei helt sist for dem som har den. Det tredje knott-panelet, «Zoom og kartutsnitt», er slettet i sin helhet: «standard zoom-nivå» satte et gulv under dekningsskalaen som dekningen svarer bedre på selv, «bygg om i valgt størrelse» sto allerede i Format-fanen, og maks kartfliser er nå et fast tall (25, altså et 5 × 5-ark) framfor en skyve som var vanskelig å ta stilling til og lett å angre for sent. «Sentrer» er absorbert av «Nord opp» i nav-gruppen, som dermed både vender kartet mot nord, sentrerer og zoomer ut. Til slutt flyttet Innstillinger ut av topprada og inn i raden som en sorterbar snarvei: søket har høyrekanten alene, og kartnavnet i midten står symmetrisk med 52 % av bredden i stedet for 42 %.

---

## 2026-09-09 — v6.6.5: Nedtellingen får et tall, og de eksterne kartene blir snarveier

Tre ting fra felttest av v6.6.4. **Nedtellings-teksten står nå OVER slideren**,
ikke ved siden av: ved 200 % tekst tok «39 minutter igjen» to tredjedeler av
bredden, og sporet satt igjen som en stump man ikke kan sikte i. Over betyr
også at slideren er like bred i begge tilstander — den flytter seg ikke når
«Av» blir til et tall. **Taket er 30 minutter**, ikke 60; halvparten gir hvert
minutt dobbelt så mye vei på skjermen, og en tur som trenger mer enn en
halvtime sammenhengende skjerm er en tur der man drar i slideren igjen uansett.
Chat-verktøyet klemmer til det samme taket og SIER fra når det klemte, ellers
ville chatten bekreftet en time brukeren ikke får. **Hamburgeren har fått et
gult merke i hjørnet med minutter igjen i svart skrift.** Ringen og tallet er
komplementære og ikke to utgaver av det samme: en ring alene kan ikke skille
fire fra seks minutter, og et tall alene viser ingen bevegelse.

**De fire eksterne lenkene er ute av hovedmenyen, og to av dem kom tilbake som
snarveier i turkartet.** Menyen er appens egne halvdeler og innstillingene
deres; «se dette stedet hos noen andre» er noe man GJØR med kartet man står i,
altså en snarvei — samme skille som v6.6.0 innførte. Street View og Vegkart
fulgte ikke med: de svarer på spørsmål om VEI, og en turkart-app har ikke veien
som spørsmål. UT.no og Google står SIST i standard-rekkefølgen, fordi de
forlater appen, og de tar punktet rett fra kartsenteret. Med chip-blokka borte
hadde `useMapContext` ingen konsumenter igjen, og hele composablen er slettet
sammen med registreringene i MapView og Turplanleggeren.

---

## 2026-09-09 — v6.6.4: Hold skjermen våken er en nedtelling i hovedmenyen

«Hold skjerm våken» lå i Innstillinger → Format, mellom papirformat og
høydekurver, og gjaldt bare kartet — mens en telefon som låser seg midt i
navigasjonen er like ille i Turplanleggeren. Den bor nå i hovedmenyen, som er
den ene flaten begge halvdelene deler, og formen byttet samtidig: av/på-bryteren
ble en slider fra 0 til 60 minutter. En bryter må slås av igjen, og den som
glemmer det finner en tom telefon — det var derfor den gamle raden bar en rød
batteri-advarsel. En nedtelling som løper ut av seg selv trenger ingen advarsel,
men bare hvis den faktisk starter på null hver økt, så den lagres ikke: en time
som gjenopptar seg selv etter en omlasting er nøyaktig den glemte telefonen
igjen. Indikatoren er en gul ring rundt hamburger-knappen, i samme farge og
strek som FAB-knottenes hold-ring, og den spises MED klokka fra toppen —
`ringDash` i `lib/holdVaken.js` er ren og testet, for en nedtelling som tegner
feil vei ser helt normal ut på et stillbilde. Nedtellingen er en singleton
(`useHoldVaken`), fordi slideren, ringen og Lende-chattens nye verktøy
`hold_skjermen_vaken` («hold skjermen våken i en time») skal svare på det samme
spørsmålet. MCP-serveren har bevisst ikke fått verktøyet: den kjører headless i
node/workerd og har ingen skjerm å holde våken.

---

## 2026-09-09 — v6.6.3: X-en i annoterings-arket avslutter plasseringen

Valgte man et symbol og trykket X, ble arket borte mens kartet sto igjen i
plasserings-modus. Arket er det eneste stedet modusen kan ses eller slås av,
så det eneste sporet var den lilla ringen rundt symbolene — og neste tapp i
kartet plasserte en «Knaus» man for lengst hadde gått bort fra. Å lukke arket
avslutter nå modusen og nullstiller det valgte symbolet. Regelen bor i
`avsluttAnnotering`, som `lukkFunksjonsSkuffer` kaller: hver modus-inngang
rydder de andre, og de tre stedene som gjorde de to linjene for hånd går
gjennom den samme funksjonen nå. Røyktesten måler at indikatoren i kartet er
borte etter X — at arket var lukket var sant også før.

---

## 2026-09-09 — v6.6.2: Kompassnåla får rød nord

Nåla i snarvei-radens «Nord»-knapp var fylt i nord og et omriss i sør. Det
sier at nåla HAR en retning, men ikke hvilken — og i et 20 px ikon er
forskjellen på fylt og åpen det første som forsvinner. Nord er nå rødt og sør
hvitt, konvensjonen fra ethvert fysisk kompass, og nåla fyller nesten hele
viewBoxen slik at waisten ikke kollapser til en strek. Rødt er bakt inn og
arver ikke `currentColor`: knappen er hvit på grønt når posisjonen står på, og
en nord-ende som fulgte med dit ville mistet nettopp det den er til for.
Røyk-sjekken krevde bare at det fantes en fylt polygon — sant også for en
ensfarget rombe — og krever nå begge halvdelene med hver sin fyllfarge.

---

## 2026-09-09 — v6.6.1: Nav-knappene inn i raden, og sorteringen viser hva den gjør

Posisjon og «nord opp» sto som to runde skiver midt på arkets høyre kant og lå
i veien for kartet de sto på. De er flyttet inn i snarvei-raden som en FAST
gruppe: samme ikon-over-etikett-form som resten, men foran en skillelinje og
med aksentgrønn flate når de er på — de bærer en tilstand, resten gjør noe. De
sorteres ikke og kollapser aldri inn i nedtrekket, for posisjonen er den ene
knappen man rekker etter mens man går.

Den sammenlagte raden brøt til to linjer på en vanlig telefon. Ettersjekken
spurte «er raden bredere enn budsjettet?», og med `flex-wrap: wrap` som
sikkerhetsnett kan den per konstruksjon aldri bli det — den bryter i stedet.
Den leser nå `offsetTop`: er ikke alle knappene på samme linje, er prognosen én
for høy. Men målingen var uansett ikke den skyldige: raden hang i den vanlige
midtstillings-innpakningen, `left: 50%` med en transform tilbake — og et
absolutt plassert element med `left: 50%` får bare halve viewporten som
tilgjengelig bredde. Raden hadde 180 px å bryte innenfor på en 360 px-skjerm,
uansett hvor riktig den regnet. Den har nå sin egen innpakning i full bredde
med samme midtpunkt, og står på én linje.

GPS-prikken i lende-knappens øverste knott er borte: posisjonen har nå en fast
av/på-knapp i raden, og to steder som sier det samme kommer i utakt.

Sorteringen flyttet lista LIVE under fingeren, så det eneste som beveget seg
var radene man IKKE holdt i. Nå er det motsatt: raden man drar i løftes ut av
flyten og følger fingeren, et stiplet spøkelse blir igjen der den lå så lista
ikke kollapser, de andre radene glir til side for å vise hvor den vil lande, og
spøkelset tones stille ut når slippet er commitet. Nummereringen er borte og
opp/ned-knappene er 32 px, slik at raden holder seg innenfor boksen sin også
ved 200 % tekst.

---

## 2026-09-09 — v6.6.0: Funksjon og innstilling er to ulike ting

Turkart-modusen hadde Måling, Sporing og Annotering som faner i innstillings-
skuffen, ved siden av Kartlag og Eksport. Det er to helt ulike ting i samme
fane-rad: en fane som STILLER INN kartet, og en fane som GJØR noe med det — og
prisen var at man måtte gjennom «Innstillinger» for å måle en avstand. Skillet
er nå ryddet. Innstillinger er bare innstillinger, med seks faner i rekkefølgen
Kartlag, Kartstil, Stemning, Format, Eksport, Utvikler. Alt man gjør er en
snarvei over kartet: Stifinner, Runde, Måling, 3D, Annotering, Sporing, Info —
og de tre som trenger et panel har fått sin egen skuff, med samme form som
punkt-arket (45 dvh starthøyde, dra-håndtak med maksimer og minimer,
tekststørrelse og lukk i headeren).

Snarvei-raden måler seg selv i stedet for å rulle eller klippe: den viser så
mange knapper som faktisk får plass på skjermen og legger resten bak et
nedtrekk, med tallet på hvor mange som ligger der. Utvidet bruker
`flex-wrap: balance` for jevnt fylte rader der nettleseren kan det, med `wrap`
som fallback under — raden bryter, den klipper aldri, så en bom i målingen
koster en ekstra linje og ikke en knapp utenfor skjermkanten. Nedtrekket skjules
ALDRI, heller ikke når alt får plass, for det er også eneste vei til «Sorter
snarveier»: rekkefølgen er brukerens, den persisteres, og det er nettopp den som
avgjør hva som er ett trykk unna på en smal telefon. Sorteringen er dra-og-slipp
med opp/ned-knapper ved siden av — et drag uten et tastatur-alternativ er en
funksjon som ikke finnes for den som ikke kan dra.

Og en opprydning som hører til: tekststørrelse-knappen virket ULIKT fra ark til
ark. Punkt-arket zoomet etikett og tittel, innstillings-skuffen zoomet bare
kroppen, og turark, målestasjon og kulturminne lot tittelen stå fast — så
«A 200 %» gjorde tre forskjellige ting avhengig av hvor man sto. Regelen bor nå
ett sted (`SkuffHeader.vue`), og den er den som allerede var riktig: alt som er
innhold zoomes, inkludert ikonene som hører til det, mens A-knappen og X-en
beholder sine 32 px — de er veien tilbake fra et valg som nettopp gjorde alt
større, og en A-knapp som vokser med sin egen effekt er en knapp man til slutt
ikke finner.

---

## 2026-09-09 — v6.5.82: Båtruter er et eget lag, og sti-fargen flyttet dit den hører hjemme

De stiplede linjene ute i fjorden var aldri stier. Rundt Håøya og Drøbak tegnet
kartet trafikkerte båt- og fergeruter med sti-symbolet, og en stiplet sti tvers
over sjøen leses som et tråkk man kan gå. De har nå sitt eget lag: ISOM-derivert
kode 561, kontinuerlig hvit underlinje med lang blå stipling oppå — sjøkartets
egen konvensjon, og bevisst en LENGRE dash enn stiens, for det er rytmen og ikke
fargen som skiller en ferdselstype fra en annen. Laget er default PÅ, ligger i
«Sjø & padling» i Lag-fanen og har sin egen slider i «Strek — dette kartet».
Kildene er to: OSM `route=ferry` (som fram til nå ble luket ut sammen med
buss-relasjonene, og som spørringen nå henter) og de Turrutebasen-strekkene der
`ruteFølger` sier båt eller ferge — attributtet ble alt parset, det var bare
ingen som spurte det. Unntaket i rute-filteret gjelder bevisst bare WAYS: en
ferge-RELASJON bærer det samme «A – B»-navnet som busslinjene gjorde, og
way-medlemmene er alt med hver for seg.

Samtidig er «Tilpass — sti-farge» samlet ett sted. De to frie fargevelgerne bodde
i Strek-FAB-panelet mens de navngitte palettene bodde i Innstillinger → Kartstil,
og de svarte på nøyaktig samme spørsmål fra hver sin kant — med hver sin
nullstilling som ikke visste om den andre. Velgerne står nå under palettene, og
seksjonen har ÉN tilbakevei: «Følg tema», som alt var paletten for «ingen
overstyring». Strek-panelet er igjen bare strekbredde.

---

## 2026-09-09 — v6.5.81: «I naboflis» er borte — trefflista sier avstand i stedet

Søkefeltet merket hvert treff som lå utenfor flisa brukeren tilfeldigvis sto i med «· i naboflis». På et ark bygd ut til mange fliser sto merkelappen på hver eneste rad, og det den forklarte var appens indre oppdeling av kartet — et begrep brukeren aldri har bedt om, og som ikke sier noe om hva man skal gjøre. Kartet panorerte uansett dit som til et hvilket som helst annet treff.

Radene bærer nå avstanden fra utsnittet i stedet — «· 1,2 km» — og lista er sortert nærmest først. Det tallet betyr det samme enten kartet er én flis eller trettiseks, og det er dessuten det som avgjør valget når seks rader heter noe med «vann». Rangerte lister rører vi ikke: «topp» står fortsatt på høyde, og navnløse vann nederst på areal, men begge bærer avstanden. Avstanden måles fra der brukeren ser når søket ÅPNES, ikke live: `results` er en computed, og en avstand lest av transform-tilstanden ville sortert lista på nytt for hver frame man panorerer bak overlegget. Uten et målt senter (test, eller en wrapper som ikke har svart ennå) står den gamle alfabetiske rekkefølgen — `filterIndex` er fortsatt ren.

Begrepet er tatt ut av chatten samtidig, for det var samme lekkasje: verktøysvarene fortalte modellen om «naboflisene», og modellen fortalte det videre til brukeren. Nå sier de at kartId er appens interne oppdeling og at den aldri skal nevnes. `merk_i_kartet` skiller derfor på noe den ikke skilte på før: et sted lenger ute i det SAMME arket merkes uten et ord om hvor det lå, mens et bytte til et annet av brukerens kart fortsatt sies — det er et ekte bytte. Røyk-sjekken for søket måler begge halvdelene: ingen rad nevner fliser, og radene bærer avstand.

---

## 2026-09-08 — v6.5.80: Lende-chatten bytter til gpt-oss-120b

Llama 4 Scout svarte ustøtt: unødvendige oppklaringsspørsmål, en selvmotsigelse rett etter et vellykket verktøykall («det høyeste punktet er ikke funnet» like etter at det var markert) og ugrammatisk norsk. `MODEL` i `cloudflare/ai-worker/wrangler.toml` peker nå på `@cf/openai/gpt-oss-120b`: sterkere på funksjonskalling og strukturert output, 131K kontekst, og $0,35 inn / $0,39 ut per M tokens mot Scouts $0,27/$0,85 — litt dyrere inn, under halve prisen ut, og det er output som dominerer i en chat.

gpt-oss ER en resonnerings-modell, altså samme familie som GLM-4.7-flash, som ble forkastet fordi den brant budsjettet på engelsk «tenking». Forskjellen er at denne har en knott: `REASONING_EFFORT` er en egen var, satt til `low`. Feltet finnes ikke på alle modeller, så Workeren kjører kallet om igjen uten det hvis første forsøk kaster — et senere modellbytte forblir én linje i wrangler.toml.

Klienten kjenner nå den tredje svarformen. Workeren tolker med vilje ikke svaret, den sender det rått videre, og gpt-oss svarer i Responses-API-form: en `output`-liste der `message`-posten er svaret, `reasoning`-posten er tenkingen og `function_call`-postene er verktøykallene. `extractText`, `extractToolCalls` og SSE-parsingen håndterer den ved siden av de to gamle formene, og tenkingen ignoreres i alle tre — også de typede strømhendelsene `response.reasoning_*.delta`. Det er ikke pynt: lekket engelsk tenking i svaret var nettopp det som gjorde GLM ubrukelig. Seks nye tester, verifisert i begge retninger.

---

## 2026-09-08 — v6.5.79: Chattens skrivefelt brekker av seg selv ved stor skrift

AppModal legger `zoom` på hele kroppen, så mikrofon- og send-knappen i Lende-chatten vokser med teksten selv om de bare er ikoner. Ved 200 % tok de to knappene og mellomrommene rundt 120 av 178 px i det zoomede laget, og skrivefeltet satt igjen med ~58 px: plassholderen brakk til ett ord per linje og ble klippet i bunnen.

Raden brekker nå av seg selv. Den er `flex-wrap`, og feltet har fått et bredde-GULV (`min-w-[10rem]`) — det er den verdien flex-linja måler mot, så knappene legger seg under feltet så snart de to ikke lenger får plass ved siden av hverandre, og feltet får hele bredden på sin egen linje. Ingen JS-terskel og ingen tekstskala-lytter: grensa er innholdets, ikke et tall vi har gjettet på, så den treffer like riktig på en smal telefon som ved 200 % skrift. Plassholderen er igjen én fast tekst.

Røyk-sjekken måler begge sidene — knappene ved siden av feltet ved 100 %, under det ved 200 %, og feltet like bredt som raden — og er verifisert i begge retninger: uten gulvet feiler den med «feltet er 96 px smalere enn raden ved 200 %».

---

## 2026-09-08 — v6.5.78: Native `<details>` for tipset, og full bredde i tre ark til

Tips-stripa i punkt-arket var en knapp og et `v-if`. Den er nå et ekte
`<details>` — stripa står over innholdet sitt, og innholdet er ren tekst, som er
akkurat formen elementet finnes for. Gevinsten er ikke færre linjer, men det
nettleseren gjør gratis: tastaturbetjening, utvidet/sammenlagt annonsert av seg
selv, og — det som faktisk er nytt — Ctrl+F finner teksten inne i det lukkede
tipset og åpner det for å vise treffet. Vue eier fortsatt tilstanden (den ligger
i localStorage), så `open` synkes fra `@toggle`, og handleren kaller bare når de
to er uenige; to eiere av samme sannhet er nettopp der en toggle-løkke oppstår.
Røyk-sjekken trykker på stripa og krever at begge sidene snudde.

Resten av `aria-expanded`-stedene i appen er gjennomgått og blir stående som de
er. De er ikke disclosures: to av dem er en «i»-knapp inne i en `<label>` med
teksten som søsken utenfor (et `<details>` ville brutt avkryssings-etiketten), to
har den utvidede teksten FØR utløseren, og resten er kombobokser, popovere og
dra-styrte paneler.

De tre andre arkene har fått samme header som punkt-arket i v6.5.77: knappene
ligger på en egen rad, og teksten under får hele bredden. Kulturminne-arket var
verst — stjerne, A-knapp og X tok rundt 120 px av en 380 px bred header, så en
tittel som «Gravfelt fra eldre jernalder på Nordre Fjellstad» brakk i fire linjer
mot en tom høyrekant. Kategori-merket og -navnet flytter opp i kontrollraden, så
raden koster ingen høyde. Målestasjon-arket gjør det samme med «Målestasjon ·
NVE», mens tur-arket får en «Tur»-etikett det ikke hadde — der koster raden en
linje, og til gjengjeld står de tre nøkkeltallene (lengde · varighet · punkter)
på én linje i stedet for å brekke med ett ledd alene nederst.

---

## 2026-09-08 — v6.5.77: Punkt-arkets header gir teksten hele bredden

Tekststørrelse-knappen og lukkeknappen sto i samme rad som koordinatene i
punkt-arkets header og tok rundt 80 px av en 380 px bred flate. Kolonnen ved
siden av dem bærer `zoom`, så ved 200 % tekst var den effektive bredden halvert
igjen: koordinatparet brakk etter kommaet, «1:10 000 · Høydekurver pr 20 m»
delte seg i to, og kildelinja ble fire linjer med en tom høyrekant ved siden av.
Samme grep som i kart- og rutelista: teksten får hele bredden, og det man kan
trykke på ligger på en egen rad. Raden koster ingen høyde — «Punkt»-etiketten
sto der fra før og har flyttet opp i den, mens knappene står utenfor de zoomede
flatene og beholder sine 32 px. Etikettene over detalj-utsnittet brekker nå
etter plass i stedet for midt i seg selv.

Røyk-sjekken for 200 % tekst måler invarianten direkte: tekst-kolonnen i
headeren skal være like bred som arket. En kolonne som er 89 px for smal ser
helt normal ut i markup — det er bare linjene som brekker, og det ser ingen
enhetstest.

Samme sak i Innstillinger: forklaringen over bredde-slideren sto som fem faste
linjer mellom overskriften og kontrollen, og skjøv selve slideren nedover. Den
ligger nå bak «Info» under slideren — man leser den én gang.

---

## 2026-09-08 — v6.5.76: Kartbredde 2–20 km, høydekurver 10/20/25/50 m, standard 10 km · 25 m

Kartstørrelsen går nå fra 2 til 20 km bredde, mot 1–16 km før. Nedre grense er
hevet fordi et 1 km-ark er mindre enn én mosaikk-flis og aldri var et turkart;
øvre er hevet fordi mosaikken bærer store ark etter v6.5.74–75. Spennet står ETT
sted (`BREDDE_MIN_KM`/`BREDDE_MAKS_KM` i `mapDensityRules`) og leses av både
pickerens slider, pinch- og hjul-klampene, Innstillinger, «Bygg om»-panelet og
det rådgivende tetthets-taket — den gule sonen på slideren regnes nå av spennet
i stedet for av innbakte tall, som var det som ville bommet på grensa den skulle
vise i det endene flyttet seg.

Høydekurve-valgene 2,5 m og 5 m er fjernet; igjen står 10, 20, 25 og 50 m. Begge
forutsatte 1 m DTM og et lite ark, og med 2 km som minste bredde fantes
2,5 m-vinduet ikke lenger i det hele tatt. Standardkartet er samtidig endret fra
8 km · 20 m til **10 × 10 km · 25 m**, altså norsk N50-manér, og tabellen som
hindrer for tette kurver på store kart følger den: under 6 km alle valg, 6–10 km
minst 20 m, fra 10 km minst 25 m. 50 m er fortsatt alltid valgbart og aldri
påtvunget. Et lagret valg på 2,5 eller 5 m faller til «auto» av seg selv, og en
lagret bredde utenfor spennet til standarden.

Under dette lå en dublett verdt å nevne: `minEquidistanceForWidthKm` sto i to
nesten like kopier — `lib/equidistanceRules.js` og
`composables/useMapSizePreference.js` — sammen med to kopier av valglista og to
av forklaringsteksten for hvorfor en knapp er grået ut. En tabell som må endres
to steder blir endret ett sted. Alt er nå ÉN kilde i `equidistanceRules`
(`EQUIDISTANSE_VALG`, `EQUIDISTANSE_M`, `minEquidistanceForWidthKm`,
`breddeHintFor`), som pickeren, Innstillinger og MCP-serverens `bygg_kart` deler.

---

## 2026-09-08 — v6.5.75: Arket bygger ikke fliser det skal slette igjen

Andre halvdel av Kirkenes-feilsøkingen. Med tegne-taket rettet i v6.5.74 sto den
andre feilen igjen: kappingen av flis-cachen slettet arkets EGNE fliser rett
etter at de var bygd. `pruneAutoTiles` ble kalt fire-and-forget med et vern som
bare dekket aktiv flis og de nettopp bygde flisene, mens de øvrige flisene i
arket sto ubeskyttet — så et ark på grensa mistet åtte til elleve fliser i det
utvidelsen var ferdig, etter at mosaikken var tegnet og før hull-tellingen
rakk å kjøre. «Gjør arket firkantet» bygde dem opp igjen, neste kapping tok dem
igjen, og hullbanneret sa noe nytt for hver runde. Det var tredemølla.

Tre endringer, og de henger sammen. Vernet dekker nå HELE mosaikk-modellen
(`arkVernIds`). Kappingen awaites før hull-tellingen, og tegner mosaikken på
nytt når noe faktisk ble kastet — modellen bygges av lagringen, og en modell som
påstår fliser IndexedDB ikke har er nøyaktig det hullbanneret feilleser. Og
siden et vernet ark ellers bare hadde vokst forbi taket i stillhet, sier en port
NEI før byggingen: `plassIArket` (ren, enhetstestet) sammenlikner arkets
størrelse med «Maks kartfliser» og svarer med en toast som peker på
innstillingen, i stedet for å bygge fliser brukeren venter på og slette dem i
samme operasjon. Porten står i både kant-utvidelsen og i «Fyll hullene» /
«Gjør arket firkantet».

Senker brukeren grensa selv, er det fortsatt arket som skal krympe — der er
vernet bevisst bare aktiv flis, men mosaikken tegnes nå på nytt etterpå så
modellen og lagringen er enige.

---

## 2026-09-08 — v6.5.74: Nabofliser tegnes så langt arket rekker, ikke bare tolv

Et ark større enn tretten celler har vært halvtomt siden mosaikken fikk et
node-tak. `MAX_GHOST_NODER` sto på tolv PARSEDE nabofliser, mens modellen fulgte
brukerens «Maks kartfliser» (16 som standard, 36 på det høyeste) — så et 5 × 5-ark
modellerte 25 fliser, lovte dem i kantpilene, i pan-grensa, i «+N fliser» og i
«6,5 × 6,5 km · 25 fliser», og kunne tegne tretten av dem. Å panorere hjalp ikke:
feste-passet filtrerer modellen ned til fliser som ALT har node, den eneste kilden
til nye noder var den første render-runden rundt aktiv flis, og auto-promotering
er av på oversikts-zoom — altså nettopp når hele arket er synlig.

Node-taket følger nå `maxTiles`, med tolv som gulv og som budsjett for den første
runden: en kart-last skal ikke betale 24 sekvensielle multi-MB-parser før første
maling. Resten fylles av feste-passet, progressivt og nærmest utsnittet først, og
utkastingen måler nå fra UTSNITTET i stedet for fra den beskyttede flisa og tar
ufestede noder før festede. Begge reglene er rene funksjoner i `ghostFeste.js`
(`manglendeNoder`, `fjernesteNode`) med enhetstester.

Utvikler-fanen har fått de tre nivåene ved siden av hverandre — festet / noder /
modellert, med taket. Det er målingen hele denne feilklassen var usynlig uten:
står «noder» stille på taket mens «modellert» er høyere, tegnes ikke hele arket,
og det ser ut som et kart med manglende data.

---

## 2026-09-08 — v6.5.73: Spøkelses-flisene culles også, i to nivåer og med måling

Viewport-cullingen har siden den kom bare sett den aktive flisa. Mosaikken rundt — inntil tolv nabofliser, festet med et rausere rekt enn cull-rekta nettopp for at et pan ikke skal blottlegge tomrom — lå upåvirket i DOM-en med alt den bærer av stier, flater og navn. På et 10 × 20 km-ark er det den største posten som ingen ser på. Passet er nå todelt, og det er den billige halvdelen som gjør mest: ligger flisa helt utenfor cull-rekta, får ROT-noden `vp-cull` — én klasse, ingen DOM-skanning, hele flisa ut av layout og paint. Ligger den delvis inne, indekseres innholdet som den aktive flisa og diffes mot sitt eget synlighets-sett.

Første pass for en flis males ABSOLUTT og ikke som en diff, og det er ikke en detalj: en diff mot et tomt forrige-sett kan per definisjon bare vise, aldri skjule, så en flis som festes MENS man står dypt inne i kartet ville stått fullt tegnet til brukeren beveget seg. Aktiv flis slipper unna det fordi dens første pass alltid skjer på oversikts-zoom, der alt er synlig uansett; en spøkelses-flis har ingen slik åpning.

Indeksen kan ikke bo sammen med den aktive: spøkelsene festes og demonteres uavhengig av kart-lastene som bygger `cullIndex`. Den bor derfor i et `WeakMap` nøklet på selve flis-noden, så den overlever en demontering og dør med noden, med en generasjons-teller som invaliderer det hurtigbufrede synlighets-settet når `resetViewportCull` eller utvikler-bryteren vasker `vp-cull` ut av DOM-en. Forskyvningen leses av attributtene `buildGhostSvg` faktisk skrev (`ghostFlisRom` i `lib/viewportCull.js`, ren og enhetstestet) framfor å anta blø-bredden, så endrer noen blø-sonen følger regnestykket med. Og feste-siden VARSLER cullingen (`onFesteEndret`): `useViewportCull`s egen watcher er registrert først i MapView, så i samme tikk ville cull-passet kjørt før feste-passet og en fersk flis stått ucullet til neste pan.

Eksport-kontrakten er urørt. `.vp-cull` bor i MapViews u-scopede stilark og aldri i kartets eget, og de fem `medAlleSpokelserFestet`-konsumentene leser attributter eller baker flisene med sitt eget stilark — en klasse på en spøkelses-rot er usynlig for dem alle. Utvikler-fanen har fått en rad som viser hvor mange fliser som er skjult i sin helhet og per-element-tallet for dem som ligger delvis inne, fordi tiltaket skal kunne vurderes i felt i stedet for gjettes på, og røyktesten har en egen sjekk som fabrikkerer to nabofliser med nøyaktig `buildGhostSvg`s attributter og krever at den fjerne culles hel mens den nære culles innvendig. Sjekken fant nettopp første-pass-feilen over, og den måtte selv rettes to ganger for å måle noe i det hele tatt: kartet panorerer bare på `touchstart`, så en mus-drag flytter ingenting, og en tur ut og inn med hjulet ender der den startet — hysteresen måler mot forrige KJØRTE pass, og de mellomliggende tikkene spises av debouncen.

---

## 2026-09-08 — v6.5.72: Kartdata som gjelder arket, og tre layout-flush-er ut av gest-stien

«Mine kart» og info-arket i turkartet sier nå det samme om et kart, og begge tallene beskriver ARKET: bredde × høyde i km og datamengden i MB, summert over aktiv flis og naboene. To feil så begge ut som at tallene ikke oppdaterte seg. Et ark på én flis falt tilbake på `halfKm` og ble skrevet som et kvadrat, så et 10 × 20 km-kart sto som «10,0 × 10,0 km» selv om `utmBbox` hadde de ekte målene; og MB-tallet var midtflisas `sizeBytes` ved siden av arkets mål, altså to ulike ting i samme setning, som sto stille mens brukeren utvidet kartet. Regelen bor nå i `lib/kartStorrelse.js` (ren og enhetstestet), `arkExtentFor` summerer byte for flisene som teller med, og mosaikk-modellen (`ghostRects`) bærer byte per flis — så «Kartdata» i info-arket er en computed som følger en utvidelse uten et eget oppdateringskall.

Ytelse: tre tvungne layout-lesninger er tatt ut av pointermove-stien. `getBoundingClientRect()` tvinger nettleseren til å flushe stil og layout for et dokument kart-transformen nettopp skitnet, og den ble betalt tre ganger per touchmove — i `clampPan` (som nå leser MapViews eksisterende `wrapperSize`, matet av ResizeObserver), i `useMapExtend.transformView` (som cacher rekta gjennom en gest; wrapperen kan ikke flytte seg mens fingrene er nede), og i `positionContextPin`, der gaten sto ETTER rekt-lesningen så den flushet layout også når kontekstmenyen var lukket. I tillegg gjøres stiplede streker solide under gest med ÉN CSS-regel i stedet for en inline stil per path: den gamle veien gikk gjennom hele dokumentet og skrev titusener av stiler både ved gest-start og ved gjenopprettingen, på nøyaktig den stien som skal være billig. Som bieffekt treffer regelen nå også en SVG som byttes ut midt i en gest — den fikk `.is-zooming`-klassen, men aldri de inline stilene.

---

## 2026-09-07 — v6.5.71: Færre ord i skuffen og i søket

Forklaringstekstene i drawer-fanene Kartstil, Kartlag og Stemning er fjernet, og det samme er monokrom-gruppas note om at relieff slås av automatisk. De var skrevet da kartstil-begrepet var nytt og trengte å forsvare seg; nå står knappene med sine egne miniatyrer og beskrivelser, og et avsnitt over dem er bare noe å bla forbi på en telefon. «Innstillinger»-fanen heter nå «Format», som er det den faktisk inneholder — kartstørrelse, format og ekvidistanse for nye kart. Søkefeltet i turkartet har fått «Søk sted» som ledetekst i stedet for en setning ingen leser ferdig, og hjelpeteksten er trimmet ned til de tre snarveiene som faktisk gjør noe («vann», «parkering», «topp»); telletallet over treffbare navn og noten om at Norge-treff ligger nederst er borte, for begge deler ser man i lista i det man skriver.

---

## 2026-09-07 — v6.5.70: Posisjons-knappen er grønn når den er på

Aktiv posisjon males nå på hele knappen og ikke i ikonet. Skiva bytter til
`emerald-600` og pin-en blir et hvitt omriss; av er som før en grå pin på den
halvgjennomsiktige skiva. Fargen er hentet fra appens egen konvensjon for «på» og
ikke fra GPS-prikken: hver vippebryter i skuffene er grønn når den står på, og
måle- og stifinner-varslene som ligger rett på kartet er `emerald-600` med hvitt
innhold — knappen har nå nøyaktig det mønsteret. Blått knyttet knappen til prikken
den slår på, men svarte på et annet spørsmål enn det brukeren stiller når hun ser
etter om posisjonen er i gang. Tonen er -600 og ikke -500 fordi hvitt på -500 gir
2,6:1, altså under WCAG 1.4.11 sitt krav på 3:1 for grafiske objekter; -600 gir
3,8:1, og den er lik på lyst og mørkt ark siden en farget flate bærer sin egen
kontrast.

Dette er tredje forsøk på samme skille, og de to første er verdt å ha i loggen:
først skiftet bare ikonets farge (blått mot grått), altså to like figurer man måtte
huske forskjellen på, og så ble ikonet fylt blått (v6.5.69), som var tydelig nok
men gjorde selve pin-en til flekken man leste — på en knapp som er 48 px. Flaten
er ti ganger større enn ikonet og leses i et øyekast på en telefon i sola.

Røyk-sjekken måler de tre tingene som kan ryke stille i den nye formen: at skiva
faktisk skifter, at ikonet IKKE blir fylt igjen — et fyll ville lagt en flekk oppå
aksentfargen — og at streken er lesbar mot flaten den ligger på. Den siste bruker
en ny `kontrast`-hjelper med den ekte gamma-lineariseringen; sjekkens gamle `lum`
er en rå vekting av 0–255 og holder til «snudde skiva med kartet», men kan ikke
svare på om hvitt er lesbart på en gitt aksentfarge. Alle fire er verifisert i
begge retninger.

---

## 2026-09-07 — v6.5.69: Posisjons-pin-en er solid når den er på

Pin-knappen over kompasset skiftet bare FARGE mellom av og på — et blått
omriss mot et grått omriss — og det er samme figur i to valører: man måtte
huske hvordan på ser ut for å se at det var av. Nå er PÅ en fylt pin med et
utstanset hull der prikken sitter, og AV er omrisset som før. Fylt mot ufylt
er to ulike figurer, så skillet bæres av flaten og ikke av fargen alene.

Hullet er en ekte utstansing og ikke en overmalt prikk: pin-en og prikken er
subbaner i ÉN path med `fill-rule="evenodd"`, så den halvgjennomsiktige skiva
bak skinner gjennom midten. Et eget fylt element måtte holdt skivas farge i
takt med den, og to halvgjennomsiktige lag oppå hverandre gir en annen valør
enn ett. Streken står i begge tilstandene med samme bredde, så silhuetten er
identisk av og på — knappen «vokser» ikke når man slår på posisjonen.

Den grå ringen rundt begge skivene er samtidig dempet fra 3 px / 45 % til
2 px / 18 %. Jobben dens er å løsne skiva fra kartet der drop-shadow-en er
svakest, altså å fortsette skyggen — på de gamle tallene leste den som et
omriss tegnet rundt knappen, et strekelement som konkurrerte med ikonet inni.
Tallene er delt av de to knappene fordi de står på samme akse.

Og en regresjon fra i går: taket som gjorde navigasjonssøyla rullbar i
liggende fikk telefonen til å tegne rullefelt oppå kartet — en grå strek langs
knappene og en under den nederste, som leses som en feil i kartet. Rullingen
står, for den er hele grunnen til at knappene er å nå i liggende; det er bare
krommet som er skjult. Den vannrette streken hadde i tillegg en strukturell
årsak: `overflow-y: auto` gjør `overflow-x` til `auto` av seg selv, altså en
rulleakse ingenting trenger, og den er nå `clip`.

Røyk-sjekken måler nå begge halvdelene av skillet på pin-en — fargen skifter,
pin-en er ufylt av og fylt på, og fyllet er samme farge som streken — og at
søyla ikke kan tegne rullefelt. Det siste måler DEKLARASJONEN og ikke
pikslene, og det er en målt begrensning og ikke slurv: headless Chromium
bruker overleggs-rullefelt, så `offsetWidth − clientWidth` er 0 enten feltet
er skjult eller ikke, og en piksel-sjekk kunne aldri blitt rød. Begge
sjekkene er verifisert i to retninger. Et `fill` som faller tilbake til «none»
og en CSS-linje som forsvinner er stille feil ingen enhetstest ser.

---

## 2026-09-06 — v6.5.68: Zoom-pilla er borte, og posisjonen har flyttet ut på kartet

Pluss- og minus-pilla kom inn etter en UU-gjennomgang som et enkeltpeker-alternativ til pinch, og er nå fjernet igjen: zoom er så innarbeidet på en telefon at pilla i praksis bare la seg over kartet uten å bli brukt. Dobbelttrykk zoomer fortsatt inn, og desktop har hele søyla (ZoomSkyv + RetningsRose) pluss tastatur. Prisen er reell og skal ikke bortforklares: pilla var enkeltpeker-alternativet til pinch (WCAG 2.5.1), og med den borte finnes det ingen enkeltpeker-vei til å zoome UT på berøring — hverken i hovedkartet eller i Fritt lende, der knappetallet i røyktesten går fra fire til to. `ZoomKnapper.vue` het derfor et navn den ikke lenger fortjente og heter nå `NavKnapper.vue`. Samtidig er alle tre hurtigknappene øverst i innstillings-skuffen borte — tegnforklaringen bor i hovedmenyen, og kompassfølgingen har aldri vært en egen beslutning: den slås på og av sammen med posisjonen, som er den eneste kombinasjonen som gir mening ute. Skuffens peek er derfor senket fra 138 til 84 px.

«Start GPS» var den ene bryteren man vil nå mens man går, og lå bak et trykk og en skuff som dekker kartet. Den lever videre som en pin-knapp rett over kompasset, i samme 48 px-skive og med samme regel om at fargen leser mot ARKETS valør og ikke mot app-chromet. Tilstanden bæres av farge og av `aria-pressed`: på er GPS-prikkens egen blå, slik at knappen forklarer prikken den slår på, og av er en nøytral grå — ikke en dempet blå, for forskjellen skal kunne ses uten å huske hvordan på ser ut. `stopPositioning()` i `useGpsSpor` slår av begge, fordi på slår på begge; uten det ville et kart som dreier seg med telefonen ikke hatt noen vei ut etter at kompass-knappen forsvant.

Underveis kom en tredje ting fram som ikke var ny, men som den ekstra knappen gjorde synlig: navigasjonssøyla på høyre kant rant ut under skjermkanten på en liggende telefon, og `.kart-ui` sto med `overflow-hidden` — som klipper, men fortsatt lager en rulleboks. Ga nettleseren fokus til noe utenfor kanten, rullet den hele kart-chromet 112 px opp, og skuffens fane-rad havnet over skjermtoppen. Overlegget er nå `overflow-clip`, som ikke kan rulles i det hele tatt, og søyla har fått et høydetak slik at den ruller i seg selv i stedet. Røyktestens liggende-sjekk måler begge deler.

---

## 2026-09-06 — v6.5.67: kompasset er sin egen flate, og rewind-knotten har fått søskenflaten sin

Kompasset i berøringssøyla hadde en knappe-bakgrunn under seg — en sirkel inni en sirkel — og valøren den skiftet på var UI-temaets. Begge deler er rettet: skiva i selve nåla er nå flaten man sikter på, og den leser mot KARTET og ikke mot chromet, fordi knappen står rett på arket (`mork`-propen mates av `isDark` i MapView, altså arkets eget bakgrunnsvalør). Skiva er 48 px, nøyaktig like bred som pilla med pluss og minus rett over, så de to leser som ett søyle-ledd og ikke som en stor og en liten knapp; trefflaten er dermed skiva selv, og aria-etiketten med gradtallet står uendret. Ikonet i den øverste FAB-knotten var 3D-ens «Oversikt»-glyf limt rett inn i boksen — full bredde, strek 2, ingen ramme — mens strek- og relieff-knottene begge er en liten glyf inne i en tynn bue. Glyfen er nå fire hjørner som rammer inn et utsnitt, med tynnere strek og god luft inn til en HEL ring: de to andre knottene måler et nivå, denne har ingen, og en bue med gap ville lovet en fylling som aldri kommer. Hjørnene sier også bedre hva knotten gjør enn en rewind-pil gjorde — den rammer inn arket slik det åpner, den spoler ikke noe tilbake i tid.

---

## 2026-09-06 — v6.5.66: Ett kompass, og en knott som viser det den gjør

Turkartet hadde to kompassnåler som begge vendte kartet mot nord: zoom-søylas nord-knapp og den øverste knotten under Lende-knappen. Nåla bor nå ETT sted. I zoom-søyla er den fristilt fra pluss/minus-pilla — den står i en egen, alltid synlig knapp med luft over, i en halvgjennomsiktig hvit sirkel (grå i mørkt tema, via `surface-2`-tokenet), og bærer Lende-knappens egen nål med rød spiss mot nord. Fram til nå sto den bak `v-if="azimut"` inne i pilla, så den dukket opp og forsvant under fingeren og skiftet pillas høyde i det kartet ble dreid. Trykket er uendret: kartet vris tilbake til nord uten at brukerens utsnitt eller zoom rører seg. Fritt lende har fortsatt ingen rotasjon, så knappen faller bort av seg selv der.

Knotten har fått 3D-visningens «Oversikt»-ikon — et rewind — fordi det er nøyaktig samme handling i den andre flata: legg visningen tilbake slik kartet åpnet seg. Funksjonen er uendret, lang-trykket åpner fortsatt zoom-panelet med standard-zoom, kartstørrelse og antall fliser. Røyk-sjekken som målte at de to nålene pekte samme vei har mistet sin andre nål; den måler nå det samme fortegnet direkte — at nåla dreier like mye og samme vei som arket — og at knappen faktisk står der på et ark i hvile.

---

## 2026-09-06 — v6.5.65: Hvorfor nullinja ligger på 9° øst

«Nord er nord» på /Om oppga tallene — Bergen 3,2° mot øst, Oslo 1,5° mot vest —
uten å si hvorfor de peker hver sin vei. Lest av en som ikke kan projeksjoner
framstår det som en inkonsekvens i kartet, og det var nettopp slik det ble lest.
Seksjonen forklarer nå fortegnet: Nordpolen ligger nord-øst for rutenettet når du
er vest for sentralmeridianen og nord-vest når du er øst for den, og størrelsen er
lengdegradsforskjellen ganget med sinus av breddegraden — den andre faktoren, som
er null på ekvator og 0,94 i Tromsø.

Så svares spørsmålet tallene reiser av seg selv: hvorfor 9° øst og ikke Greenwich.
Greenwich er en avtale om hvor lengdegrader skal telles fra, ikke et geometrisk
særpunkt; en sentralmeridian legges derimot der kartet skal brukes. UTM teller
soner fra datolinja, sentralmeridianen i sone n er 6n − 183, og Greenwich havner
derfor på en sonegrense og aldri i en sonemidte. Norges eget unntak — sone 32
strukket vest til 3° øst mellom 56° og 64° nord, så Sørvestlandet ikke deles —
viser at soneinndelingen er praktiske valg og ikke naturlover.

Til slutt Lendes eget valg, som er det brukeren faktisk ser: hele landet
projiseres i sone 32, også der Kartverket ville brukt 33 eller 35. Det er derfor
arket står markert på skrå i nord — Tromsø 9,4° mot 3,7°, Vardø 20,9° mot 3,9° —
og gevinsten er at hele landet ligger i ett rutenett, så to nabofliser passer
sammen tvers over et sted der en sonegrense ellers ville gått. Ren tekst; ingen
kode er rørt.

---

## 2026-09-06 — v6.5.64: Sann nord overlevde ikke sitt eget panTo

Et ferskt ark skulle åpne med sann nord opp, men gjorde det ikke: lasteløypa satte
rotasjonen riktig og kalte så `panTo` for å åpne på dekning — og `panTo` satte
rotasjonen til 0, altså kartnord. Samme linje gjorde at «Sentrer»-knappen på
Lende-FAB-en rettet arket opp på rutenettet i stedet for mot nordpolen, og at et
søketreff vred et rotert ark tilbake til kartnord. Kompassknappen ved pluss og
minus var den ene veien som virket, fordi den går rett på `rotateTo`. Regelen bor
nå ett sted: «ikke behold rotasjonen» betyr sann nord, samme hvile-vinkel som
`reset()` allerede brukte — i `panTo`, i `reset()` og i dobbelttrykk-nullstillingen.
Flatene uten nord-UI sender ingen nordvinkel og er uendret. Avviket er størst der
det merkes: 9,4° i Tromsø, 20,9° i Vardø.

---

## 2026-09-06 — v6.5.62: De to kompassnålene peker samme vei

På en telefon står det to nåler på skjermen samtidig: nord-knappen i zoom-pilla
oppe til høyre, og kompasset på «Sentrer» nede til høyre. Så snart kartet var
dreid, pekte de hver sin vei — speilet om loddrett, altså like på et ark i hvile
og mest gale på 90°. Feilen er ett løst minustegn: pilla roterte nåla MOT
skjermvinkelen til nord i stedet for MED den, og har gjort det siden pilla kom i
v6.5.48. Den har ingenting med sann nord å gjøre; nord-arbeidet gjorde den bare
lettere å få øye på, siden et dreid ark nå er den vanlige tilstanden i Finnmark.

Kartet har tre avlesninger av én og samme verdi — `rotationSliderDeg`, altså hvor
nord ligger på skjermen: kompass-FAB-en, desktop-rosa og zoom-pilla. De to første
var enige, og pilla er rettet etter dem. Kontrakten er nå skrevet på propen, så
neste leser ikke må utlede den av tre kallsteder.

Ingen enhetstest kan se dette: begge nålene er riktige tall som ender i hver sin
`transform`, og prosjektet enhetstester ikke Vue-komponenter. Ny røyk-sjekk dreier
kartet 60° i en egen berøringskontekst og krever at de to nålene står innenfor én
grad av hverandre — og sier fra når de er speilvendte, som er signaturen til
nettopp denne feilen.

---

## 2026-09-06 — v6.5.61: Kanthåndtakene peker langs arket igjen

v6.5.60 dreide de åtte kantpilene mot sann nord. Resonnementet holdt på papiret —
«Nord i lende» er en påstand om himmelretningen — men felttesten avgjorde motsatt:
merket sluttet å flukte med arkkanten det sitter på, og et håndtak på skrå av sin
egen kant leses som en feil i kartet lenge før noen leser det som en kompassretning.
Trekant-geometrien er tegnet for å flukte (v5.25.5–6), og hjørnemerket for å ha
beina parallelle med arkets to kanter; begge deler er gjenopprettet.

Merket er altså et ARKMERKE og ikke et kompass: det sier hvilken flis et trykk
bygger, og flisene ligger i UTM-rutenettet. Kompasset er kompassnåla og rosa, som
begge trekker nord-korreksjonen fra og fortsatt gjør det — v6.5.59 er urørt, arket
lastes fortsatt ferdig rotert mot sann nord og eksporten likeså. Reverten er
fullstendig: fradraget i `edgeKnobDeg`, propen i MapView, røyk-sjekken og
/Om-avsnittet er tatt ut. Begrunnelsen står igjen som en merknad i koden, så neste
leser ikke tar den skjeve pila for en bug og gjør forsøket om igjen.

---

## 2026-09-06 — v6.5.60: Kanthåndtakene peker mot sann nord

De åtte pilene på arkkanten pekte langs flisrutenettet, som er UTM. Etter at
arket i v6.5.59 begynte å stå ferdig rotert mot sann nord, arvet merkene den
skjevheten: pila merket «Nord i lende» sto 1,5° fra loddrett i Oslo og 19,9° i
Kirkenes, altså tydelig på skrå på en skjerm der nord ellers er opp. «Nord» er en
påstand om himmelretningen, og et merke som sier det uten å peke dit er en feil
man kan navigere etter. `edgeKnobDeg` trekker derfor nord-korreksjonen fra, og
merket peker rett opp på et ark i hvile — og fortsetter å peke mot sann nord når
brukeren dreier kartet selv.

Prisen er betalt bevisst: trekant-geometrien i MapEdgeHandles ble tegnet for å
flukte med arkets ytterkant (v5.25.5–6), og hjørnemerket for å ha beina parallelt
med arkets to kanter. Ingen av delene holder lenger. Ankeret og utstikket er
urørt — de er geometri mot arkkanten og ikke en retningspåstand — så det er
`knobDeg` alene som er kompass. Ny røyk-sjekk leser den ekte `--knob-deg` på en
ekte knapp, fordi enhetstesten ser regnestykket men ikke om MapView faktisk
sender korreksjonen inn.

---

## 2026-09-06 — v6.5.59: Nord er nord

Kartet er UTM 32N-projisert, og rutenettets nord er ikke sann nord — avviket er
opptil 19,9° i Kirkenes, 3,2° i Bergen og 1,5° i Oslo. Over et 2 km-ark er
meridiankonvergensen praktisk talt konstant, så det er en ren ROTASJON av hele
arket og ingen forvrengning: to ting som ligger rett nord–sør i terrenget kan
gjøres til å ligge rett nord–sør på skjermen. Et ferskt ark åpnes derfor ferdig
rotert, og «nord»-knappene lander samme sted. Vinkelen måles med prosjektets
egen `wgs84ToUtm32` gjennom en sentraldifferanse (`nordavvikDeg` i `lib/utm.js`)
og ikke med den sfæriske tilnærmingen, som bommer med seks bueminutter i
Kirkenes — da kan den aldri komme i utakt med der kartet faktisk tegner ting.
`rotation` er fortsatt SKJERMROTASJONEN, så alt som regner på skjerm-geometri er
urørt; det er bare brukerens avlesning — rosa, gradtallet, kompassnåla — som
trekker korreksjonen fra. Eksporten har fått en bryter i Eksport-fanen, fordi
rotasjonen der koster papir: arket må vokse så det roterte rektangelet får
plass (`lib/nordRamme.js`). Uansett hvilken vei bryteren står, skriver kolofonen
nederst til venstre ut orienteringen og antall grader — et ark uten app rundt
seg må si det selv. Labelene counter-roteres mot ARKETS rotasjon og ikke mot
null, ellers ville hvert stedsnavn stått 19,9° på skrå på papiret. Offline-fila
og 3D-teksturen roteres ALDRI: den første vises igjen i en app som roterer
arket selv, den andre legges på et terreng som bygger sin egen orientering.
Ingen bakoverkompatibilitet: kart lagret før denne versjonen gjenopprettes i
den rotasjonen de ble forlatt i.

---

## 2026-09-05 — v6.5.58: Nordlyspilla klippet seg selv ved stor tekst

Hode-cella i nordlyspanelet var `shrink-0` med `min-width: 6.5rem`, og begge
deler bommet ved stor systemtekst. `shrink-0` låser cella til sin
max-content-bredde — «Svært sterk» er 213 px ved 200 % — mens pillas
innholdsboks bare er 170 px når strimmelen til lukkeknappen er trukket fra. Da
fløt pilla over, og `overflow: hidden` klippet. Gulvet i rem gjorde det verre:
det vokste i takt med teksten mens plassen ikke gjorde det, så det var størst
nettopp der det gjorde mest skade. Cella kan nå krympe (`flex: 0 1 auto`),
styrkeordet kan brytes (`overflow-wrap: anywhere`, uten den er et ord på 90 px
et gulv ingen flex-regel kommer under), og polstringen viker sist
(`min-width: 0`). Feilen kom inn i v6.5.54 og sto rød i røyktesten på master i
tre leveranser fordi jeg merget uten å vente på CI — og den slapp gjennom
verifiseringen i v6.5.55 fordi jeg målte på 406 px, mens 3D-overlegget gir raden
310 px når navigasjonssøyla står der. Denne gangen er den ekte komponenten målt
med ekte demotall over 200–406 px × rot-font 16/20/24/32 × alle seks
demo-stegene: ingen overflyt, X-en aldri klippet, alle fire tallene i behold, og
fortsatt én linje ved vanlig tekst. Samtidig venter den nye røyk-sjekken fra
v6.5.57 på at 3D-overlegget faktisk er `ready` før den leser sol/måne-knappen —
knappene står bak `phase === 'ready'`, så et for tidlig oppslag svarte `null` og
ble lest som «vi kom ikke i natt». Og kravet om «fire tall» var en påstand som
ikke holdt: SKYER-raden kommer fra MET-varselet og ikke fra demoen, så tre tall
er det riktige svaret på en runner der varselet ikke svarer — panelet gjetter
ikke om skyer. Sjekken teller nå tallene ved vanlig tekst og krever at stor tekst
ikke tar noen av dem bort.

---

## 2026-09-05 — v6.5.57: Nordlysvarselet kommer også når 3D åpner rett i natt

Åpner man 3D når sola alt står under horisonten, åpner visningen i nattmodus av
seg selv (v6.1.0) — men nordlyspanelet kom ikke. Man måtte innom dagmodus og
tilbake for å se varselet, og gardinene med det.

Årsaken er at natt-inngangen fantes som to lister: mount-stien, som kjører når
3D åpner i en modus den allerede står i, og `watch(nightOn)`, som kjører når
brukeren bytter. Mount-lista startet nordlysdemoen, men ikke det ekte varselet.
Sto `nightOn` sann fra første frame, endret den seg aldri, watchen fyrte aldri,
og hentingen skjedde ikke. Samme klasse som målingen som aldri kjørte fordi raden
ikke fantes ved montering (v6.3.12): en tilstand som er sann fra start ser ut som
«ingen endring». Begge kallerne går nå gjennom ÉN funksjon, `startNordlys`, så de
to sidene ikke kan drive fra hverandre igjen.

Røyktesten har fått en sjekk som faktisk dekker den stien. Den eksisterende går
inn i natta ved å TRYKKE og ville ikke sett dette. Den nye åpner 3D som allerede
står der, i en egen nettleser-kontekst med `Date` forskjøvet til en januarnatt
over Vardåsen — om 3D åpner i natt avgjøres ellers av når CI kjører, og en sjekk
som bare virker om kvelden blir grønn ved et tilfelle. Klokka går fortsatt (bare
et fast tillegg); `page.clock` ville frosset timerne 3D-byggingen henger på.
NOAA stubbes, så panelet vises fordi hentingen ble startet og ikke fordi sola er
urolig. Sjekken sier fra hvis klokke-skjøvet slutter å virke, i stedet for å
rapportere det som manglende nordlys.

---

## 2026-09-05 — v6.5.56: Zoom-knappene i ruteplanleggeren finner plassen sin selv

Delings-banneret og zoom-kontrollene i `/rute` lå som hver sin absolutt boks, og
zoom-boksen fikk `top` i piksler fra en ResizeObserver på banneret — banneret har
to størrelser og kan endre høyde underveis (install-info, rutevalg), så høyden
ble målt live. Men «ligg under banneret, og øverst når det ikke finnes» er
nettopp det normal flyt gjør gratis: de to deler nå én absolutt kolonne med
`flex-col` og `gap-2.5`, og hele målingen er borte. Avstandene er verifisert
uendret i Chromium — 12 px fra toppen uten banner, 10 px under banneret med det,
i både kollapset og utvidet tilstand — og de skalerer nå MED tekststørrelsen,
siden `gap` og `top` er rem, der de faste pikslene sto stille. Kolonnen er
`pointer-events-none` og bare banneret og knappesøyla slår trykk på igjen, så den
tomme plassen ved siden av og mellom dem slipper kart-trykk gjennom slik den
gjorde før. `inviteBannerRef` måles fortsatt, men bare av `inviteTopObstructPx`,
som er ekte geometri — hvor mye av kartflaten banneret dekker, til innrammingen
av ruta — og ikke layout.

---

## 2026-09-05 — v6.5.55: Nordlyspanelet bryter seg selv, uten måling

Brytingen som kom i v6.5.54 var en ResizeObserver: den la tallene på én linje,
spurte browseren om det fløt over, og stablet hvis det gjorde det. Den virket,
men den var en løkke rundt et spørsmål CSS kan svare på selv — og en løkke som
observerer sin egen layout har en feilklasse ingen deklarativ regel har. Den slo
til underveis: panelet ble stående stablet når teksten ble skrudd ned igjen,
fordi det observerte elementet var vårt eget svar. `flex-basis: max-content` på
tall-cella sier nøyaktig det vi mener — cellas ønskede bredde er tallenes
naturlige bredde — og `flex-wrap` gjør resten. Ingen em-terskel, ingen container
query, ingen måling, og dermed ingenting som kan bomme når fonten på en annen
telefon er bredere enn den vi målte på. En terskel ble vurdert og forkastet
nettopp derfor: den målte bredden varierte 20,2–21,7 em med innholdet alene, så
ett tall ville stablet for tidlig i den ene enden og klippet i den andre.

X-en er samtidig tatt ut av flyten og plassert i pillas eget hjørne. Det er det
som gjør henne umulig å klippe: flex-bryting tar med seg alt etter brytepunktet,
så en X i flyten etter tallene følger dem ned på neste linje. Plassen hennes
reserveres av `padding-inline-end` i rem, altså knappens egen størrelse og ikke
et brytepunkt. Målt i Chromium på 412 px: brytepunktet følger nå innholdet — ett
tall står på linja til 150 % tekst, fire brede tall bryter allerede ved 125 % —
og X-en står innenfor pilla med null overflyt i hver eneste kombinasjon.

Samtidig slettet: `src/lib/coastline.js`, 344 linjer og fem eksporter uten en
eneste referanse i verken app, MCP-server eller skript. Den rekonstruerte land
fra OSM-kystlinjer, og ble avløst av `seaFromDem.js` og `marineTopology.js`, som
bygger ÉN autoritativ sjø-geometri.

---

## 2026-09-05 — v6.5.54: Stor tekst brekker ikke lenger overleggene i 3D

Infokortet i natthimmelen hadde navnet og de tre knappene på samme rad: knappene
`shrink-0`, navnekolonnen `flex-1 min-w-0` — altså basis 0 uten min-content-gulv,
en kolonne som får det som blir til overs. Ved 200 % app-tekst oppå Androids egen
tekstskalering ble det ingenting, og «Bjørnevokteren» ble målt til 0 px bredt over
28 linjer, én bokstav om gangen. Et gulv på navnekolonnen ville bare flyttet
spørsmålet — for smalt og feilen står, for bredt og knappene klippes bort av
kortets `overflow-hidden`. To ting som skal vokse uavhengig av hverandre hører
ikke hjemme på samme rad, så nå har hver sin: knappene er én rad som aldri trenger
å krympe, navnet en rad som alltid har hele kortbredden å bryte over. Kortet er
samtidig gjort bredere (96 vw mot 86, og `sm:max-w-md`), fordi det er det eneste
panelet i 3D som bærer løpende tekst. Røyktesten måler invarianten direkte ved
32 px rot-font: navnelinja skal holde minst 60 % av kortbredden, og knapperaden
skal ikke stikke utenfor kortet.

Værraden og nordlyspanelet hadde hver sin utgave av samme feil. I værraden er
MET-attribusjonen nå stablet UNDER X-en og satt på én linje: cellen er 58 px mot
85 og X-en sitter midt i den, så et tekstbrudd ved siden av lukkeknappen leses
ikke lenger som noe klemt — og den sparte bredden gir en værtime tilbake. I
nordlyspanelet sto hode, tall og X på én linje med `shrink-0` på alle tre, i en
pille med `overflow-hidden`; ved 200 % tekst fikk tallene ikke plass, og det som
ble klippet var LUKKEKNAPPEN ytterst — altså et varsel man ikke kunne bli kvitt.
Svaret er ikke å fjerne tall, for alle fire svarer på hvert sitt spørsmål, men å
gi dem en linje til når de trenger den: over et målt tekstnivå faller de ned på
egen rad under hodet og X-en og bryter fritt der. Målt i Chromium på 412 px
holder alle fire tallene seg fra 100 % til 200 % tekst, X-en står innenfor pilla
hele veien, og panelet faller tilbake til én linje når teksten skrus ned igjen.

---

## 2026-09-05 — v6.5.53: Stjernemerkene er kuratering, og følger med fila

Stjernemerkede kulturminner har fulgt med i `.lendekart`-fila siden de kom, fordi
`kartPakke` sprer hele kart-posten og bare stripper markeringer, GPS-spor og
strekstil. Det var riktig, men utilsiktet — og et felt som ser personlig ut, men
ikke står i lista over personlige felt, er nøyaktig den slags som ryddes inn dit i
god tro. Beslutningen står nå skrevet begge steder: en stjerne er kuratering,
«disse er verdt å se på denne turen», og det er det som har verdi for den som får
fila, mens markeringer og spor er en dagbok. Ingen atferd er endret.

---

## 2026-09-05 — v6.5.52: Stjernemerkede kulturminner, og ikonene vekk på mobil

Kulturminner og fredede lokaliteter kan nå stjernemerkes fra infopanelet, og merkingen
bor i kart-recorden og ikke i et eget bibliotek: slettes turkartet, forsvinner
merkene med det, uten noen forelder-løs rad å rydde etterpå. I selve kartet får
et merket minne den samme svake ripple-ringen som et himmellegeme har i
stjernehimmelen — to pulser i utakt rundt et fast omriss, i to valører så den
holder kontrasten på både lyst og mørkt ark, og borte i eksporten fordi en
frossen puls på papir bare leses som en feil i kartet. I «Mine kart» står antallet
som en gul pille foran kartnavnet, og bare når det er noe å telle. Innebygde kart
har ingen record å skrive til, så der tilbys ikke knappen i det hele tatt. I
tillegg skjules det venstrestilte ikonet per lagret kart og rute på små skjermer:
det bar ingen informasjon, og ved 200 % tekst spiste det bredden de to tekstlinjene
trengte.

---

## 2026-09-05 — v6.5.51: Stjernekikker, lesbart infokort i natta, og en toast som ikke lover for mye

Natthimmelens infokort tåler nå stor tekst: det latinske navnet er flyttet ned på
egen linje, posisjonslinja («nord, 79° over horisonten») fyller full bredde i
stedet for å brekke i en smal kolonne ved siden av knappene, og navnet får bryte
framfor å bli klippet til «Cas…». Bytter kortet objekt, blinker krysshåret i den
minimerte pilla tre ganger i himmelens egen fremhevingsfarge — kortet står nesten
alltid sammenlagt, og da er det ikke gitt at man ser at den ene tekstlinja ble en
annen. Værraden og nordlyspanelet følger nå tekstvalget fra hovedmenyen, som Info
og POI-filteret alt gjorde; værradens plassmåling er lagt om fra ramme til
`offsetWidth`, siden de to enhetene spriker inne i et `zoom`-lag. Pilla i
himmelsøket ellipserer i stedet for å brekke «Finn på himmelen» over ti linjer.
«Stargazer» heter Stjernekikker. Og toasten om kappede kulturminner krever nå at
taket faktisk bet: den sa «97 i dette utsnittet — viser de første 96, zoom inn for
å se resten», der ingenting var kappet og ingen zoom kunne hentet det siste.

---

## 2026-09-05 — v6.5.50: «Se etter oppdatering», og den automatiske sjekken som kunne kjøre seg fast

`checkForUpdateNow()` i `lib/swUpdate.js` ble skrevet for en «Se etter
oppdatering»-knapp, men knappen ble igjen i svg-insights da Lende ble skilt ut:
funksjonen sto med null kallere, og appen hadde ingen manuell vei til en ny
versjon i det hele tatt. Den er nå én komponent, `VersjonSjekk.vue`, delt av de
to stedene versjonen står — hovedmenyen og Om-siden — fordi en knapp bare det
ene stedet er en knapp halve appen ikke vet om. Den har sin egen «Oppdater
nå»-knapp selv om App.vue alt viser et banner ved treff: banneret ligger på
z-100 og hovedmenyen på z-201, så et treff funnet fra menyen ville svart med en
knapp bak menyen man står i. Samtidig går den automatiske sjekken i `main.js`
gjennom samme funksjon i stedet for rå `reg.update()`. Det siste kunne kjøre seg
fast for godt: `reg.waiting` ble lest bare én gang, ved registrering, og bare
hvis en gammel service worker kontrollerte siden da. Sto en ny worker allerede og
ventet uten at banneret rakk å bli satt — hard reload, eller `controller` ennå
null — ga `update()` ingen `updatefound`, for skriptet på serveren er identisk
med det som alt venter, og appen kunne foregrunnes hver time i en uke uten at
banneret dukket opp. `checkForUpdateNow()` leser `reg.waiting` på nytt etter hver
sjekk og er dermed den ene av de to som kommer seg løs igjen. En ubrukt eksport
er helt gyldig kode og et manglende kallsted er nettopp ingenting, så ingen
enhetstest kunne se dette; røyktesten åpner nå menyen og krever at knappen
svarer.

---

## 2026-09-05 — v6.5.49: Zoom-knappene ned og inn i Fritt lende, ruteliste, punkt-ark og 3D-filter tåler 200 % tekst

Zoom-pilla på høyre kant lå på `--ovl-rose` og dermed oppå snarvei-raden
(Stifinner/Runde/Måling/3D/Info), som står på `--ovl-top` og er 56 px høy — på en
telefon når raden helt ut i kanten. Søyla har fått sin egen slot, `--ovl-nav`,
som er radens underkant pluss luft. Selve pilla er flyttet ut i
`kontroller/ZoomKnapper.vue` og tatt i bruk i Fritt lende, der zoom fram til nå
bare fantes som pinch — altså en fleirpunkts-gest uten enkeltpeker-alternativ
(WCAG 2.5.2) i den ene modusen som er laget for votter og kaldt vær. Uten
`azimut` faller nord-knappen bort av seg selv, så modusens rotasjonslås står
urørt; røyktesten for ruter teller nå fire knapper i stedet for to.

«Mine ruter» har fått samme oppdeling som «Mine kart» (v6.5.47): teksten får hele
bredden, stjernene ligger under den, og del/slett står i motsatt ende av en egen
rad nederst. Del og slett satt før til høyre for navnet og spiste den bredden de
to tekstlinjene trengte, og stjernene lå som 28 px-mål rett ved siden av en
slette-knapp — en vurdering man endrer ofte, vegg i vegg med noe endelig.
Trykkflatene er 36 px, og åpne-knappen omslutter ikke lenger de andre.

Punkt-arket brakk ved 200 % tekst. Hele kroppen ligger i en `zoom`-blokk, så den
effektive bredden halveres — og med faste `grid-cols-2`/`grid-cols-3` fikk «Del
kart og sted» rundt 100 px og ble fire ord under hverandre, «Parkering» ble
«Par-ke-ring», og annoteringene ble klippet til «Kn…». Rutenettene brekker nå
etter plass (`auto-fit` + `minmax`), som gir det vante antallet kolonner ved
100 % og færre når plassen tar slutt, uten et eneste mediespørsmål. Meta-linjene
i headeren brekker i stedet for å klippes, og kopier-knappen følger første linje
når koordinatparet går over to.

POI-filteret i 3D har fått samme grep som Info-pilla fikk i v6.5.44. Fram til nå
byttet den grønne pilla seg ut med den utvidede boksen, og boksen sto i FLYTEN i
en `justify-between`-rad: den vokste mot venstre til den nådde Info-pilla og rant
så ut over høyre skjermkant, med sin egen minimer-knapp utenfor skjermen. Pilla
er nå den eneste bryteren og står i flyten alene, så raden er nøyaktig like bred
åpen som lukket, og kroppen henger som et nedtrekk forankret i høyre kant med
eget tak og egen rulling. Merkelappene brekker i stedet for å klippes — «Kn…»
sier ikke hvilket lag man skrur av. Røyk-sjekken måler nå begge retninger: at
verken hjelpen eller filteret flytter den andre, og at filterkroppen holder seg
innenfor skjermen.

---

## 2026-09-05 — v6.5.48: Universell utforming — hele appen gjennom WCAG 2.2

Fem grupper i én leveranse, i den rekkefølgen de betaler seg. Byggingen på forsiden og i kart-utvidelsen kan nå AVBRYTES (`AbortController` hele veien ned i `buildMapFromCenter`), `/nytt` har fått hovedmenyknappen tilbake, Utvikler-fanen er `userOnly`, og lang-trykk på FAB-knottene har samme fyllring som ankeret — gesten sto bare i en `aria-label`. Lyst tema remapper nå også aksentskyggene 300/400: førti tekststeder skrevet som `text-amber-300/80` sto igjen som lys aksent på lys papir, målt 1,29:1. Alle interaktive elementer har fått en global `:focus-visible`-ring, og de ni `focus:outline-none`-ene som slo den i hjel er borte. `user-scalable=no` er ute av viewporten (SC 1.4.4). Skjemaer, faner og brytere har fått navn, roller og live-regioner: forsidens og skuffens fanerader er ekte `tablist`-er med piltaster og roving tabindex, 3D-ens knapperad er `aria-pressed`-brytere med tempo som `radiogroup`, tur-scrubberen er en `role="slider"` med piltaster, og statusbannere skiller `role="status"` fra `role="alert"`.

Teksthierarkiet er ikke lenger skrevet som opasitet. `text-ink/55` og slektningene komponerte mot ulik bunn i de to temaene — 6,1:1 i mørkt og 3,8:1 i lyst, altså én klasse som besto i det ene og strøk i det andre. 555 kallsteder er byttet til `--color-ink-2/-3/-4`, faste toner per tema, og `uiKontrast.test.js` måler hvert nivå mot hver flate i CI og feiler både på et gulv under 4,5:1 og på drift mellom tabellen og `style.css`. Grønne knapper med hvit tekst målte 2,5:1 og er nå emerald-700; de gule toastene er amber-800 med `on-accent`; GPS-prikken har fått en mørk ytterkontur, siden den hvite ringen målte 1,05:1 mot kartets kremgule bunn. Til sist tastaturet: FAB-ankeret og -knottene svarer på Enter og mellomrom (og Meny-tasten for holdet), skuffa er en `role="dialog"` med Escape og fokus inn og ut, hovedmenyen og 3D har fokusfelle (`lib/fokusFelle.js`, ren og testet), håndtakene er ekte kontroller med piltaster, kartflata kan panoreres og zoomes med tastatur, og berøring har fått zoom og nord-knapp med én finger — pinch og to-finger-vri var eneste vei, som SC 2.5.2 ikke tillater. Alle fokusflyttinger bruker `preventScroll` — MapViews rot er `overflow-hidden`, men en slik boks kan fortsatt rulles programmatisk, og uten flagget dro fokuseringen av skuffas første knapp flata 465 px opp så de åtte lende-pilene havnet utenfor viewporten. Røyktesten har fått tre nye sjekker som måler nettopp dette: tastatur på kartflata, fokus inn og Escape ut av skuffa (og at flata ikke rullet), og at fokusringen faktisk males.

---

## 2026-09-05 — v6.5.47: Nedlasting rett fra kartlista

Kart-radene i «Mine kart» har fått handlingene på egen linje, og en ny
nedlastings-knapp ved siden av «gi nytt navn» og «slett». Knappene sto før til
høyre for kartnavnet og stjal bredden fra de to metadatalinjene under det, som
dermed ble kuttet med «…» på en vanlig telefon; nå får teksten hele bredden.
Nedlastingen gir samme `.lendekart`-fil som «Del som offline-fil» inne i
kart-visningen — importen sto allerede rett over lista, så eksport og import
henger nå sammen på samme side.

Selve pakke- og leveringsveien er flyttet til `lib/kartFilDeling.js` og DELT av
de to knappene. Det er poenget med uttrekket: en snarvei som pakket «nesten det
samme» ville gitt turkameraten et kart uten kulturminner eller verneområder,
uten at noe i UI-et sa hvilken knapp som ga hvilken fil. Kart-raden er dessuten
blitt en ekte `<button>` med egen fokusring, og de tre ikonknappene ligger nå
utenfor den — en knapp i en knapp er ugyldig markup, og `@click.stop` er en
avtale man må huske hver gang det kommer en knapp til.

---

## 2026-09-05 — v6.5.46: Kvadratisk, stående, liggende — og kompasset dekker skjermen

Formatvelgeren har tre valg med ett ord hver. «Portrett (mobilskjerm)» og
«Utskrift (A4)» er slått sammen til STÅENDE, og LIGGENDE er ny — begge er
A-format, samme ark snudd. Skjerm-aspektet var aldri et format: det var
telefonens tilfeldige forhold, altså et annet ark på hver enhet og et som ikke
lar seg skrive ut. Undertekstene var dessuten det som brakk ved 150 % tekst,
der tre kolonner delte ordene midt i seg («Kvad-ratisk»); knapperaden bryter nå
i stedet for å dele. Lagrede valg fra før migreres — begge de gamle var høye
ark, så begge blir stående. Og «Sentrer»-knappen skalerer nå til DEKNING og
ikke bare til brukerens standard-zoom: regelen om at kartet fyller skjermen med
god margin gjaldt bare ved åpning, og med et liggende ark på en høy skjerm ble
letterboxen to kremgule felt over halve visningen.

---

## 2026-09-05 — v6.5.45: Den grønne knappen gjør det lista gjør, og skjemaet tåler 200 % tekst

Hjelpeteksten under søkefeltet — «Søk etter et sted — eller trykk den grønne knappen …» — er fjernet begge steder den sto. Den forklarte en pin som står rett ved siden av feltet den snakket om, og ved stor tekst spiste den plassen til det den forklarte. Den grønne knappen er samtidig skrumpet fra 40 til 36 piksler, altså lik mikrofonen ved siden av; høyre-paddingen og spinner-plasseringen i begge søkefeltene følger de nye målene.

Knappen betyr nå det samme som lista over den, men bare der lista bygger. På «Mine kart» — forsiden og modalen — lager et trykk et kart der du står, nøyaktig som et valg fra trefflista gjør: posisjon, stedsnavnoppslag, og så samme `byggKartFra` som søket bruker. I «Flere valg» er ingenting endret: der VELGES stedet bare, og brukeren gjør resten av innstillingene før kartet lages. Det er hele skillet mellom de to flatene, og nå sier knappen det. Følgen er at `open-picker { gps: true }` → `pickerGps` → `start-gps` / `?gps=1` ikke har noen avsender igjen, og hele den kjeden er borte.

En nektet tillatelse blir sagt. Både mikrofonen og posisjonen var helt stille når nettleseren sa nei — `useSpeechInput` fanget koden i en `error`-ref ingen leste, og knappen slo seg av igjen med det samme, så det så ut som om den var i stykker. `lib/mikrofonFeil.js` er ny og er søsteren til `lib/gpsFeil.js`: én kilde til teksten, delt av begge søkefeltene. Begge modulene har fått et RÅD ved siden av etiketten, for en tillatelse man har avvist én gang spørres ikke om på nytt — brukeren må vite hvor den slås på igjen, og at man alltid kan skrive søket i stedet.

To ting som brakk ved 200 % tekst er rettet. Forhåndsvisningen hadde en fingerbred renne på 50 piksler på hver side som alltid skal kunne rulle siden; inne i et `zoom`-lag halveres den logiske bredden, så rennen spiste 100 av 168 piksler og kartet kollapset til en 24 pikslers firkant med sin egen km-merkelapp og Kartverket-kreditering brettet over seg. Rennen er nå `clamp(0px, (100% - 160px) / 2, 50px)`: uendret der det er plass, og den viker for kartet når det blir trangt. Begge merkelappene har fått `whitespace-nowrap`. Og «Lag turkart» er festet til bunnen bare opp til 125 %: over det er baren dobbelt så høy som den er tegnet for og spiste nesten hele den synlige delen av skjemaet, så det var knapt plass til én rad i trefflista. Ved 150 og 200 % ruller den med som siste rad, og trefflista maler nå uansett over den. To røyk-sjekker i `royk:ruter` holder begge fast, og de måler i MODALEN og ikke på `/nytt`: `zoom` settes av `AppModal`, mens `MapPickerView` ikke skalerer i det hele tatt — første utgave av sjekken sto grønn uansett hva koden gjorde. Verifisert i begge retninger: 72 piksler uten fiksen, 272 med.

---

## 2026-09-05 — v6.5.44: Stargazer i himmelen, og en hjelp som ikke dytter

Løfter man blikket i dagmodus, er himmelen tom — blå flate og noen skyer — mens det ene stedet i appen der det faktisk er noe å se opp på, nattmodus, nås fra en sol/måne-knapp nede i venstre hjørne som ikke handler om himmelen man nettopp så opp i. «Stargazer» står nå midtstilt der blikket er, og bare der: den vises på `serOpp` og forsvinner i det man drar seg ned igjen, så den koster ingen kartflate. Den ligger under resten av overlegget i stablingen, og raden den står i slipper pekeren gjennom — ellers ville den svelget nettopp det draget nedover som er veien tilbake til kartet.

Infopanelet i 3D byttet fram til nå pilla si ut med den utvidede boksen, og boksen sto i flyten i en `justify-between`-rad. En åpnet hjelp dyttet derfor det grønne POI-filteret ut av skjermen og tok med seg sin egen lukkeknapp ut av syne — man satt igjen med en tekstblokk uten noen synlig vei ut. Headeren blir nå stående og er selve bryteren, med en chevron som sier hvilken vei neste trykk går, og kroppen henger under som et nedtrekk utenfor flyten. Raden er dermed like bred åpen som lukket, og filteret flytter seg aldri. Kroppen bærer sitt eget tak og sin egen rulling, siden kallstedet ikke lenger kan pakke den i en `overflow`-boks uten å klippe nedtrekket bort. To røyk-sjekker holder begge delene fast: Stargazer må dukke opp når blikket er løftet og faktisk åpne natta når man trykker, og POI-filteret måles til å stå stille og innenfor skjermen med hjelpen åpen.

Kommentaren over `HALF_KM` i `scripts/build-vardasen-svg.js` hevdet samtidig at demokartets 4 km var «samme utsnitt som app-standarden». Det stemte da den ble skrevet, men app-standarden er siden blitt 8 km med 20 m ekvidistanse (`DEFAULT_MAP_WIDTH_KM`) mens demokartet ble stående — så kommentaren pekte på en binding som ikke lenger fantes. Utsnittet er likevel ikke vilkårlig, og kommentaren sier nå hvorfor det er som det er: røyktesten avviser et kart under `EKTE_KART_MIN_BYTES` som mistenkelig lite og cacher det ikke, så et halvert ark ville sendt hver eneste kjøring tilbake til Overpass; 16 av 36 røyk-sjekker krever ekte kart og blir grønne fordi de er tomme om stier, vann og navn forsvinner; og kartet er et produkt-artefakt som service-workeren forhåndshenter for flymodus. En nabo-kommentar med samme feil er rettet i samme slengen: DEM-en sto oppført som 1000 × 1000 celler for et 5 × 5 km-ark og er i virkeligheten 800 × 800 for 4 × 4 km.

---

## 2026-09-05 — v6.5.43: Skjermen din, ikke vår — rotasjon og en A-knapp i hvert panel

Manifestet låste den installerte appen til høykant. Det er borte: `orientation`
er `any`, så Lende roterer med telefonen på Android slik den alltid har gjort på
iOS (som aldri har støttet feltet). Kartarket er kvadratisk, så liggende gir mer
av det i bredden — på sykkelstyret, i bilholderen, i 3D og på høydeprofilen — og
WCAG 2.1 SC 1.3.4 sier at innhold ikke skal være bundet til én retning uten at
retningen er vesentlig. Prisen er at telefonen kan snu når man går med den i
hånda, og svaret på det er telefonens egen retningslås, som appen nå følger.
Røyktesten måler liggende mot stående framfor mot null: kart-SVG-en og de dokkede
lende-pilene stikker utenfor i begge retninger med vilje, så spørsmålet er om
rotasjonen gjorde det verre. Samtidig fikk hvert infopanel en A-knapp som går ett
hakk opp i hovedmenyens egen skala og runder tilbake til 100 %. Syklus-knappen
ble fjernet i v2.4.13 fordi tilstanden var skjult; den innvendingen er besvart
ved at knappen bærer verdien i klartekst på sin egen flate. Tegnforklaringens
rader er samtidig gjort fleksible — prøven har 120 px som basis og ikke som lov,
og teksten legger seg på egen linje når det blir trangt, i stedet for å stå som
én bokstav per linje og renne ut av arket ved 200 %.

---

## 2026-09-04 — v6.5.42: Et valg på natthimmelen kvitteres der man ser

Trykker man på en løs stjerne, står blikket der fingeren var — mens hele svaret kommer et helt annet sted på skjermen, i en pille som kanskje alt sto der fra forrige valg. Stjerna løftes 1,6× i størrelse, og det er for lite til å fange et øye som ikke visste at det skulle se etter noe. Nå slippes to røde bølger ut fra legemet, ett skudd på drøyt et sekund, som ripplen i turkartets søketreff. De skiller seg fra den permanente trykk-ringen på globene med vilje: ringen sier «dette kan du åpne» og blir stående, bølgene sier «det skjedde» og dør. De starter innenfor ringens 46 px og vokser ut til 104, og de er røde fordi rødt er den ene fargen som får lyse i nattmodus. Regelen for hvor bølgene står bor i en ren modul med tester; shaderen får ferdige tall. Kvitteringen gis til det som ER et punkt og ikke har noen annen bekreftelse — løse stjerner, pluss Merkur og Venus, som verken har ring eller globe. En formasjon får den ikke: middelretningen ligger i tom himmel for en figur som spenner 40°, og figuren lyser uansett opp selv.

---

## 2026-09-04 — v6.5.41: Demokartet virker i flymodus, ikke bare hvis du var heldig

Det innebygde Vardåsen-kartet lot seg ikke åpne uten nett. Kartdata fikk sin
egen uversjonerte cache i v6.5.39, men den fylles av kart-ruta i
service-workeren, som er network-first — altså først når kartet FAKTISK hentes
over nett. Hadde man aldri åpnet demokartet mens man var på nett etter siste
deploy, sto cachen tom, og flymodus ga «kartet finnes ikke» på det ene kartet
som ikke kan mangle: det ligger ferdig bygget i bundelen. Kartet hentes nå ved
INSTALLASJON av service-workeren, altså ved hver deploy — som også er det som
holder det ferskt, siden `lende-data` er uversjonert og den første kopien ellers
ville blitt liggende for alltid. Hentingen går forbi HTTP-cachen, ellers kunne
forrige deploys kart blitt skrevet inn som ferskt, og den kan ikke blokkere
installasjonen.

Klienten dro i motsatt retning av seg selv. `fetchBuiltinSvg` henter med
`cache: 'reload'` og prøver på nytt med en `?v=`-URL — begge grep for å komme
forbi en gammel stale-while-revalidate-service-worker som kunne svare med en
avkuttet kopi. Uten nett peker de bort fra de eneste kildene som kan svare: den
cache-bustede URL-en har hverken kart-cachen eller HTTP-cachen sett, og `reload`
går forbi dem begge. Vet nettleseren at vi er offline, spørres det derfor én
gang, uten busting og med `force-cache`. Begge retningene er enhetstestet, og
installasjons-regelen måles på `public/sw.js` selv.

---

## 2026-09-04 — v6.5.40: Tre trefflater — kula, stjernene og kulturminnene

Planetvisningen i 3D lukkes av et trykk utenfor kula, men gesten er ikke å
gjette på: uten en synlig utvei trykket brukerne X-en oppe til høyre, som lukker
hele 3D-visningen. «Tilbake til natthimmel» står nå midtstilt under kula og gjør
nøyaktig det trykket gjør — legger kula tilbake og legger infokortet SAMMEN, ikke
lukker det (v6.3.5). Den forklarende teksten i kortet er fortsatt fjernet (v6.3.3);
en knapp er en affordanse, en bruksanvisning er ord man må lese i mørket.
Stjerner som ikke er med i noen figur var nesten umulige å treffe rett over
horisonten, og årsaken var ikke terskelen på 46 px: `handleTap` spurte himmelen
BARE når terrengstrålen bommet, så silhuetten under stjerna spiste hele nedre
halvdel av trefflata. Himmelen konsulteres nå også etter et terrengtreff, gatet
på NATTMODUS — der er nåler, stier og kurver skjult, så et terrengtapp har ingen
konkurrerende betydning, og porten kan ikke stjele fra en nål, et veipunkt eller
GPS-en fordi de avgjøres tidligere i kjeden. I turkartet får kulturminner,
fredete minner og vannmålestasjoner en trefflate på 44 px: symbolene er 3,2 mm
fordi ISOM-print krever det, så flaten måles i SKJERMROM (`lib/markorTreff.js`)
framfor å tegnes inn i SVG-en, som eksporteres til PNG, PDF og `.lendekart`.

---

## 2026-09-04 — v6.5.39: Flymodus startet appen i v6.5.17, og tre andre kanter

Service-workeren har ikke slettet en gammel cache siden v6.5.16. Den utgaven
droppet `lende-`-prefikset fra cache-navnene, mens opprydningen i `activate`
fortsatte å lete etter nettopp det prefikset — så filteret traff ingenting, og
hver utgave etter den la igjen sitt eget skall for alltid. Uten nett svarte
`caches.match()` fra den ELDSTE av dem, siden den søker cachene i
opprettelsesrekkefølge, og flymodus bootet derfor appen i v6.5.17 mens
nettleseren hadde v6.5.38 på disk. Prefikset er tilbake (opprydningen tar med
seg de prefiksløse restene fra v6.5.16–v6.5.38), oppslaget av `index.html` er
scopet til gjeldende skall som et gjerde under opprydningen, og kartdata har
fått en egen UVERSJONERT cache: et bygget kart-SVG endres ikke av at appen får
en ny versjon, og lå det i det versjonerte skallet ville hver deploy tatt
offline-kartet til brukeren var på nett igjen. Regelen er enhetstestet mot
`public/sw.js` SELV — en kopi i testen ville stått grønn gjennom hele feilen.

«Mine kart» ble stående oppå kartet når man valgte kartet man allerede sto i.
AppMenu lukker modalen på en rute-watch, og en push til gjeldende rute er en
no-op: `route.fullPath` endrer seg aldri, og watchen fyrer aldri. Med ETT lagret
kart traff det hver gang — boot-gjenopptaket sender deg rett inn i det ene
kartet du har, så raden i lista ER kartet du står i — mens man med to kart
vanligvis traff det andre og aldri så feilen. Samme lærdom som Fritt
lende-snarveien i v6.5.33, og løsningen er den samme: all navigasjon ut av
panelet melder seg med `navigert`, og verten lukker på hendelsen framfor på
ruta. Gaten er en røyk-sjekk med ett kart i basen, verifisert i begge retninger.

Samme kart kunne importeres om og om igjen, og kopi nummer to fikk navnet
«(importert)». Identiteten til et importert kart er nå avsenderens navn OG
opprettelsestidspunkt, notert ved importen — så en ny import av det samme kartet
åpner det du har, også om du har døpt om kopien din eller avsenderen har
eksportert fila på nytt. Kart importert før denne versjonen mangler notatet og
kjennes bare igjen på samme FIL, som er nøyaktig tilfellet feilen ble meldt for.
Navnekollisjonen står urørt for to kart som faktisk ER ulike, og cache-radene
skrives om selv ved en dublett — den ferske TTL-en er hele poenget med fila.

Og «Failed to fetch» er ute av kartets feilskjerm. Den var engelsk, teknisk, og
taus om det ene brukeren kan gjøre noe med. Oversettelsen bor i
`lib/lastefeil.js`, som holder to ting fra hverandre: vet nettleseren at vi er
offline, er det en pålitelig negativ og vi sier det rett ut, ellers påstår vi
ingenting om nettet — captive portal og wifi uten oppstrøm rapporteres begge som
online — og sier i stedet hva kartet KREVER. Våre egne norske meldinger
(«Ugyldig SVG») slipper gjennom uendret.

---

## 2026-09-04 — v6.5.38: Vedlikeholdsrapporten ser nå på tvers av de fire katalogene

`npm run vedlikehold` har hele tida svart på «er denne katalogen i orden?», én
katalog om gangen. Den svarer nå også på «svarer de fire likt om samme pakke?».
Det er et spørsmål ingenting stilte før: Dependabot ser hver katalog for seg og
kan per konstruksjon ikke se drift mellom dem, og det var nettopp slik
`@modelcontextprotocol/sdk` fikk stå på 1.29 i rot og 1.23 nestet inne i den
deployede MCP-Workeren til noen tilfeldigvis leste to filer i samme økt.
Regelen bor i `scripts/versjonsdrift.mjs`, som er ren og enhetstestet — ingen
fs, ingen nett; kallerne leser filene. Deklarerte områder og låste versjoner
sammenliknes ALDRI mot hverandre: `^4.0.0` og `4.125.3` er ikke et avvik, de er
to ulike spørsmål, og en katalog uten lockfile bidrar derfor bare til den
deklarerte lista. Navnet leses etter SISTE `node_modules/` i stien, så en nestet
kopi er nettopp det som telles. Lista sorteres etter FLATE og ikke etter navn,
av samme grunn som resten av rapporten. Første kjøring fant én deklarert drift
(`wrangler` ^4.125.0 i mcp-worker mot ^4.0.0 i proxy og ai-worker) og 22 låste —
og den siste lista viser samtidig at rot-lockfila har fem noder der `version`
ikke stemmer med tarballen i `resolved`, alle stemplet med appens egen versjon
fra den gang. Installasjonen er likevel riktig, siden npm installerer fra
`resolved` + `integrity`; reparasjonen står igjen som en egen sak.

---

## 2026-09-04 — v6.5.37: Fritt lende-snarveien slutter å selge mot hovedveien

Snarveien i den tomme kart-lista spurte «Vil du bare ha et turkart uten noe mer
fuzz?». Låneordet var det som var hørbart, men feilen lå under: setningen påstår
at hovedveien er tungvint, mens hele grunnen til at knappen er tonet og ikke en
grønn CTA er at skjemaet over fortsatt skal være hovedveien. Overskriften sier nå
forskjellen — «Ett kart, ingen innstillinger» — og ikke stedet, for «der du står»
er nøyaktig hva den grønne pin-knappen rett over gjør. «Krever nett» blir
stående: dette er det ene stedet i appen der premisset snus, og den som står i en
tom liste har aldri sett hovedmenyens rad som sier det.

Den gule flata er borte. Mot kortet den ligger i målte `bg-amber-400/[0.08]`
1,02:1 i lyst tema — den kostet en fjerde betydning for gult i denne fila (valgt
fane, FAB-ring, varselpanelet hundre linjer opp, favoritt-stjerna) og leverte
nesten ingen flate-kontrast. Grønt var utelukket av samme grunn som i v6.5.28:
Fritt lende ER «lag kart der jeg står». Raden er nøytral nå, og gjenkjennelsen
bæres av kompass-glyfen fra hovedmenyens egen Fritt lende-rad, så de to
inngangene til modusen ser ut som samme sted.

De to småtekstene lå på 4,08 og 2,70 mot WCAG AAs 4,5 i lyst tema. De to linjene
som står igjen måler 12,26 og 5,42.

---

## 2026-09-04 — v6.5.36: Ingen grafikk bak hamburgeren

Toppbaren på forsiden hadde fire kontur-ringer fra logoen som bakgrunn. De var
ment som et diskret ekko, men de ligger under den ENE knappen i baren og bryter
opp silhuetten hennes. I lyst tema, der ringfargen var mest mettet mot den varme
papirtonen, leses det som et grafisk element knappen har falt oppå — en
dekorasjon som konkurrerer med en kontroll om det samme hjørnet, taper.

`--logo-ring` var toppbarens eneste bruker og er tatt med. Et tema-token uten
konsument er en invitasjon til å sette dekorasjonen tilbake i god tro.

---

## 2026-09-04 — v6.5.35: Hovedmenyen er tre likeverdige inngangar, og fanene er borte

Modus-segmentet øverst i hovedmenyen så ut som faner over et innhold som ikke
var faner. Det er fjernet, og navigasjonen er flyttet inn i radene under som en
grønn pil høyre — «gå til funksjonen» — der «+» sto. For Turplanleggeren var
«+ Ny rute» dessuten nøyaktig samme navigasjon som segmentet, altså to knapper
med én handling; for Turkart åpnet «+» en modal som «Mine kart» uansett åpner
selv. Fritt lende har fått samme pil, så menyen har tre likeverdige inngangar.

Rekkefølgen er fast: Turkart øverst, alltid. Den fulgte modusen, og en meny som
stokker om på seg selv etter hvor du står er en meny man må lese hver gang
framfor å treffe på muskelminne. Hvor du er, sies av kort-markeringen, som ikke
flytter noe. Fritt lende-raden var av samme grunn gatet på modus; nå står den
fast som de to andre.

Fane-raden «Turkart / Ruteplanlegger» er borte fra menyens modaler. «Mine kart»
og «Mine ruter» har hver sin tittel, og en fane-rad der er en snarvei til den
andre halvdelen av appen midt inne i den ene — to funksjoner som aldri brukes
samtidig. Hjem-siden beholder den: der er `?tab=` en ekte rute-kontrakt, og
siden er per definisjon fellessiden.

Ledeteksten over Tegnforklaring og Spør Lende er nå «Hjelp i lende». Den sa «På
kartet» eller «Ruteplanlegging» etter modus, mens radene under er de samme i
begge halvdeler — en overskrift som skifter uten at innholdet gjør det, får
leseren til å tro at innholdet gjorde det.

Og den tomme «Mine turkart»-lista forklarer ikke lenger søkefeltet og
pin-knappen som står synlige rett over den. Teksten står igjen der geolokasjon
mangler: der finnes ikke pin-knappen, og søket er det eneste som er å gjøre.

Nyhetsbanneret nederst i menyen er borte, og `lib/nyheter.js` med det. Det var
laget for å presentere Fritt lende, og den modusen har nå en fast rad med egen
pil to skjermlinjer lenger opp — et banner som peker på noe man allerede ser er
støy i en meny hvis hele poenget denne runden var å bli enklere. Kommer det en
ny modus som må annonseres, er banneret én fil å skrive om igjen; å la det stå
tomt i mellomtida er ikke gratis.

---

## 2026-09-04 — v6.5.34: Fritt lende henter kartet selv, og sier mindre

Tom-tilstanden var fem avsnitt: hva knappen gjør, hvor stort arket blir, at man
må svare ja i nettleserens dialog, og til slutt det ene som ikke sier seg selv.
Knappen er den eneste kontrollen på skjermen og boblen peker rett på den, så nå
står bare det ene igjen — «Nøyaktig posisjon» ligger ikke i dialogen nettleseren
viser, men i nettleserens egne innstillinger, og uten den er dette den stille
feilen: en omtrentlig plassering svarer med en fix, arket bygges, og det ser like
ekte ut selv om det er sentrert kilometer unna.

Har du alt gitt posisjonstillatelse, og har du ikke noe ark, henter modusen
kartet uten et trykk. Porten er «ingen ark», og det er invariant 1: med et ark på
skjermen er et bygg en erstatning, og da skal det fortsatt ligge et trykk mellom
det å åpne modusen og det å miste arket. Oppslaget spør aldri om en tillatelse
det ikke har — bare `granted` teller, `prompt` ville reist en dialog brukeren
ikke ba om, og Safari som ikke svarer på spørsmålet gir den gamle oppførselen.
Uten dekning bygges det ingenting.

Blokka kan dessuten rulles. Med 200 % tekst er den høyere enn skjermen, og roten
er `overflow-hidden` — så både overskriften og siste linje ble klippet bort uten
noen vei til dem, i nettopp den innstillingen modusen finnes for å tåle.
Sentreringen er flyttet fra `place-items-center` til auto-marger: `place-items`
skyver et for høyt barn ut over rullestartkanten, og den overflyten er unåbar.

«Fritt lende» er dessuten en ekte `h1` og ikke en fet `p`. Det er sidens eneste
overskrift, og en skjermleser som lister overskriftene fant ingenting å liste.

Om-siden beskrev dessuten en ekvidistanse-linje på linjalen som ble tatt bort i
v6.5.27. Den sier nå det som faktisk gjelder: 1:10 000 med 10 meters
ekvidistanse, fast i denne modusen.

---

## 2026-09-03 — v6.5.33: Snarveien til Fritt lende lukker panelet den står i

Snarveien i den tomme «Mine kart»-lista navigerte selv, med
`router.push('/fritt')`, og lot eieren om å rydde bort panelet. Det så riktig ut
fordi rute-byttet uansett river modalen med seg — men står du ALLEREDE i Fritt
lende, er navigasjonen en no-op. `route.fullPath` endrer seg ikke, watchen i
AppMenu som nullstiller `sheet` fyrer aldri, og «Mine kart» ble stående oppå
arket etter at menyen bak den forsvant.

Knappen emitter nå i stedet, og kalleren eier både lukkingen og ruta: i
hovedmenyen er det `goFrittLende`, som allerede er den ene som kjenner
`replace`-regelen — modusen er en bryter og ikke en drill-down, så
tilbake-knappen skal ikke lande i det vanlige kartet. Forsiden har fått samme
regel; snarveien brukte `push` og var uenig med hovedmenyens egen rad.

Røyktesten tar den nå fra `/fritt`, altså nettopp der navigasjonen ikke gjør
noe, og sjekken er verifisert i begge retninger.

---

## 2026-09-03 — v6.5.32: Et hold på en lende-pil åpner ikke punkt-arket lenger, og teksten skalerer videre

Nettleserens EGEN long-press var problemet begge veier. Kanthåndtakene eier
holdet sitt selv og stopper `pointerdown`, så vår egen long-press-timer fyrte
aldri på dem — men Androids `contextmenu` bobler opp fra hva som helst under
fingeren, og kart-wrapperen åpnet punkt-arket på den. Et hold på en kantpil ga
dermed både pilla med retning og kostnad OG et punkt-ark ingen hadde bedt om.
`onContextMenuEvent` har nå den samme vakten `onPointerDownLongPress` alltid har
hatt: et element med egen klikk-handler eier trykket.

Den samme nabo-effekten markerte teksten i arket. Åpner du et punkt med et hold,
ligger arket under fingeren i det nettleseren starter sitt eget tekstutvalg — og
kartflaten er `select-none`, men arket er det ikke, for teksten SKAL kunne
markeres for opplesing. Vakten står nå fra vår timer fyrer til fingeren slippes
og dreper `selectstart` og `contextmenu` i nøyaktig den luka. Ingen
`user-select: none`, ingen `pointer-events: none` på teksten: utenfor holdet er
den helt vanlig.

Headeren i punkt-arket følger dessuten hovedmenyens tekstvalg, som kroppen under
alltid har gjort — det samme gjør tips-kortet og DETALJER-etiketten. Koordinatene
er det man åpner arket for å lese, og de sto igjen på 13 px mens alt annet vokste.
Zoomen ligger på tekst-kolonnen og ikke på header-raden — en zoomet
`justify-between`-rad skalerer polstringen og dytter lukkeknappen ut av skjermen.

Hovedmenyen har fått et fjerde tekstvalg: 200 %. Lista i `useUiTextScale` er den
ene kilden — menyen utleder knappene sine av den — så et femte valg er én linje.
Etiketten ligger nå på sin egen linje over knappene, for fire knapper og en
etikett på samme rad får ikke plass på en telefon.

I 3D er stedsnavnene på globene større (12 px mot 9), og de følger tekstvalget
som resten av overlegget. Taket på navnet er i `vw` og ikke i rem, så det er et
ekte tak på SKJERMEN: blir teksten stor nok, brekker «Hellasbassenget» over to
linjer med bindestrek i stedet for å legge seg utover halve planeten. Infokortet
i natthimmelen er samtidig blitt høyere — to tredjedeler av skjermen mot drøyt
halve — og taket er flyttet fra den rullbare forelderen og inn i kortet selv, der
det må ligge for at headeren skal bli stående når kroppen ruller. Og den
minimerte pilla klipper ikke lenger navnet til «M»: retningen er detaljen som
kan krympe, navnet er grunnen til at pilla står der.

Med 200 % blir plassholderne i inputfeltene lengre enn feltene, og de ble klippet
midt i et ord. Regelen om ellipse må stå på selve inputen og ikke på
`::placeholder` — målt i Chromium gir den siste hard klipping, fordi
overflow-boksen er inputens. Ved fokus får plassholderen dessuten inputens egen
tekstfarge i full styrke, altså hvit på mørk flate og blekk på lys: den er der
for å bli lest i det øyeblikket man skal skrive. `currentColor` og ikke `white`,
for hele UI-en snur `--color-ink` mellom temaene.

Og feltet for kartnavnet gjentok overskriften sin ordrett: «Navn på kart» sto
både over feltet og inni det. Plassholderen spør nå om det man faktisk skriver
inn — «Hvor i lende?».

Alt er dekket av røyktesten, og de tre feilrettingene er verifisert i begge
retninger.

---

## 2026-09-03 — v6.5.31: Fritt lende får én tekststørrelse, markerbar tekst og en knapp som sier hva den gjør

Oppdaterings-banneret sto i full bredde mens det ventet på et halvbygd kart.
Teksten var riktig, men en boks over hele skjermen leses som et modalt lag — den
ser ut til å sperre hovedmenyen og Lende-knappen, som den aldri gjorde. I arbeid
er den nå en chip like bred som innholdet; ledig, med knapp, står den som før.

Tomtilstanden i Fritt lende hadde tre tekststørrelser, og et hint i 12 px er det
ingen som leser på en skjerm der det er det eneste som står. Nå er alt i modusen
én størrelse, overskriften bærer forskjellen med vekt alene, og teksten følger
hovedmenyens 100/125/150-valg — noe den som eneste tekstflate i appen ikke gjorde.
Hintet om «Nøyaktig posisjon» sier nå HVOR innstillingen bor: under tillatelser
for nettstedet i nettleserens egne innstillinger, som en engangsinnstilling.
Eieren fant den ikke selv, og uten den er dette den stille feilen — omtrentlig
plassering svarer med en fix, arket bygges, og det ser like ekte ut selv om det
er sentrert kilometer unna. Til slutt et «God tur i fritt lende».

`select-none` er flyttet fra roten til kart-flata. Den er der for gestene, men på
roten arvet hver eneste tekst i modusen den, og da kan ingen markere noe for
opplesing eller oversettelse. Overleggene er ren tekst over et ark og har ingen
gest å beskytte.

Knappen — modusens eneste kontroll — står nå i logoens egen gul med en myk glød
fram til første trykk, og har fått en bue innenfor sikteringen som ekko av
høydekurvene i merket. Over den peker en boble ned på knappen med teksten «GPS
på? Trykk her for å hente kart», én gang, til første trykk. Et siktekors i
chrome-grått leses som «vis hvor jeg er», ikke som «hent et kart».

En tom «Mine kart» får en snarvei til Fritt lende. Modusen bor bare i
hovedmenyen, og en tom liste er nøyaktig der noen står som ville hatt et kart
uten skjemaet over. På /om er versjonsnummeret ute av Fritt lende-fanen, og de to
avsnittene som fortsatt sa 500 meter er rettet til 250 — de ble glemt i v6.5.29.

---

## 2026-09-03 — v6.5.30: Tomtilstanden i Fritt lende ber om posisjon, ikke om nett

Under «Trykk knappen nede til høyre» sto det «Krever nett.» i kursiv. Eieren
leste plasseringen som rar, og den er det: nett er implisitt for et ark som
bygges av Overpass og Kartverket i det du trykker, og hovedmenyen sier det
allerede. Det brukeren faktisk må gjøre for at knappen skal virke, sto ikke
noe sted — slippe til posisjonen, og velge «Nøyaktig posisjon» framfor
omtrentlig. Den siste er den stille feilen: omtrentlig plassering svarer med en
fix, arket bygges, og det ser like ekte ut selv om det er sentrert kilometer
fra der du står.

Samtidig er røyk-sjekken for avstandsporten rettet. Den lette etter «Nytt
utsnitt først» med versal N, mens setningen i v6.5.29 ble skrevet om slik at
frasen havnet midt i den. Porten virket, sjekken bommet. Den matcher nå uten
hensyn til store og små bokstaver og uten grensa i seg, og krever i tillegg at
meldingen navngir hva avstanden måles fra — en sjekk med tallet bakt inn blir
grønn av feil grunn neste gang grensa flyttes.

---

## 2026-09-03 — v6.5.29: Flisene får sin fulle bredde igjen, og porten er 250 m

Forhåndsvisningen i «Nytt turkart» fikk loddrette svarte renner mellom
flisekolonnene på en 360 px-telefon. Årsaken er Tailwinds preflight, som setter
`img { max-width: 100% }`: flisene er absolutt plassert 256 px fra hverandre, og
er containeren smalere enn det — 204 px etter modalens polstring, seksjonens og
previewens nye `mx-[50px]` — klemmes hver flis inn til containerbredden mens
posisjonene blir stående. Høyden er inline og uberørt, og det er nettopp derfor
båndene var loddrette og bare loddrette. Målt i Chromium på 360 px: 226 px flis i
en 228 px boks før, 256 px etter. `max-w-none` på begge fliselagene retter det.
Samtidig er avstandsporten i Fritt lende senket fra 500 til 250 m, og teksten når
porten er stengt sier nå hva avstanden måles fra — «du er 10 m unna» ble lest som
«10 m fra å kunne bygge», altså stikk motsatt av det tallet betyr.

---

## 2026-09-03 — v6.5.28: Én vei inn til et nytt kart, og forhåndsvisningen står først

Forsiden hadde to grønne knapper som gjorde nøyaktig det samme — den store
«Lag kart der du står» i tom-tilstanden og pin-knappen i søkefeltet — og to
identiske primærhandlinger på samme skjerm er ikke et valg, det er en gjetning
om hvilken som er den ekte. Den store er borte. Pin-knappen bygger ikke lenger
selv: den henter posisjonen og åpner det samme skjemaet som «Flere valg»,
sentrert der du står, så begge inngangene ender på samme sted og forskjellen er
bare om senteret er søkt opp eller målt. Kan ikke posisjonen hentes, sier
skjemaet fra i en egen boks i lesbar størrelse i stedet for elleve piksler grå
tekst. I skjemaet heter navnefeltets overskrift nå «Navn på kart», som er det
feltet alltid har vært — den gamle overskriften beskrev koordinatlinja under,
og den er fjernet: senteret velges i forhåndsvisningen, ikke i fire desimaler.
Forhåndsvisningen er flyttet opp rett under navnet, foran Bredde, Høydekurver
og Format, fordi utsnittet er hovedvalget og de tre andre justerer noe man da
allerede ser. Og gest-flaten har fått en port: en bryter under overskriften,
av som standard, med den gamle overskriftsteksten som label. Uten den traff
hvert drag forbi previewen kartet i stedet for siden, og utsnittet flyttet seg
uten at noen ba om det. Previewen har i tillegg 50 piksler luft på hver side,
så det finnes en renne som alltid ruller siden.

Røyktestens stjernekikker-sjekk fikk samtidig rettet en tidsavhengig rød som
ikke hadde noe med denne endringen å gjøre. Globe-halvdelen krevde at ett av
månen/Mars/Jupiter/Saturn sto over horisonten, med begrunnelsen «praktisk talt
alltid ett av de fire oppe» — og det er ikke sant: 3. september 17:39 UTC sto
månen 3° UNDER horisonten over Vardåsen og ingen av de tre planetene var oppe.
Bare Venus, som ikke har globe. Alle grønne kjøringer fram til da lå mellom 06
og 15 UTC. Sjekken slår nå på utvikler-bryteren `lende-3d-himmel-tvang`, som
finnes for nøyaktig dette, og rydder den bort igjen i en `finally`. Halvdelen
som tester et stjernebilde hopper samtidig over legemene, siden tvangen legger
dem foran formasjonene i lista.

---

## 2026-09-03 — v6.5.27: Fritt lende måler avstanden fra senter, og porten er 500 m

Linjalen bærer nå «N m fra senter» i stedet for ekvidistansen så snart en
posisjon er kjent. Ekvidistansen er fast 10 m i denne modusen og leses én gang;
avstanden er tallet man trenger mens man går, fordi arket rekker 1 000 m ut til
hver kant og det er avstanden som sier når det tar slutt. Ved 500 m skifter
tallet til aksentfarge, og det er samme grense knappen står bak: over den bygger
et trykk et nytt ark der du står, under den sentrerer det og sier når et nytt
utsnitt blir tilgjengelig. Det avløser regelen om at et tap aldri fikk bygge
innenfor arkkanten — den var bygget rundt samme frykt, men målte det gale, for
«utenfor arket» er en grense man krysser én gang mens «har jeg nok kart foran
meg?» er spørsmålet man faktisk stiller. Lang-trykket er derfor borte: med
porten på plass gjør et hold nøyaktig det tapet gjør, eller nøyaktig ingenting.
Og en nektet posisjon sier det nå: modusen var helt stille når tillatelsen ble
avvist, med en chip som lette etter en fix som aldri kunne komme — den samme
alerten som «Lag kart der jeg er» viser, fra en delt kilde (`lib/gpsFeil.js`) så
de tre stedene som melder GPS-feil ikke kan drive fra hverandre.

---

## 2026-09-02 — v6.5.26: Kart-cachen var aldri i rekkevidde — røyktesten kjører nå også på master

Cachen fra v6.5.24 virket, men ingen andre enn PR-en som skrev den kunne lese
den. Et kjørende workflow henter bare caches fra sin egen gren eller fra
standardgrena, og røyktesten kjørte bare på `pull_request` — så hver PR skrev
kartet til sin egen gren og fikk det slettet i det PR-en ble merget. Målt på
PR #373, den første etter at cachen kom inn: full bygging fra Overpass og
Kartverket, og så «Cache saved with key: royk-vardasen-v1-123-…» til en gren
som forsvant minutter senere. Testen kjører derfor nå også på push til master,
som er det ene omfanget alle grener kan lese fra. Uten paths-filter, fordi
GitHub Actions ikke støtter YAML-ankere og en kopiert sti-liste ville driftet
fra originalen første gang noen la til en sti bare ett sted. På master avbrytes
heller ingen kjøring lenger av en nyere push: der er jobben å FYLLE cachen, og
en avbrutt kjøring skriver ingen.

---

## 2026-09-02 — v6.5.25: Stedsnavn følger kartet mens du roterer

Counter-rotasjonen av tekst hoppet over hele rotasjons-gesten: navnene lå på
skrå så lenge fingrene var nede og snappet vannrett først når man slapp. Nå står
de opp hele veien.

Begrunnelsen for hoppet var ekte, og den er ikke fjernet — den er MÅLT. Under en
gest er kart-diven et composited lag, så selve rotasjonen er gratis; i det vi
skriver en ny transform på tekstene, må hele SVG-en rasteriseres på nytt hver
frame, og kostnaden vokser med arket. Tre grep gjør at det nå går: én
rAF-koalescert skriving per frame i stedet for én per touchmove, et snapshot
bygget ÉN gang per gest (all querySelectorAll, closest og baseVal ut av
frame-løkka, og alt som er cullet eller LOD-skjult ut av settet), og et
frame-budsjett som tar tida på hvert pass. Sprenger passene budsjettet, faller
den tilbake til den gamle oppførselen for resten av kartets levetid og skriver
hvorfor i perf-loggen — vi gjetter ikke på hva telefonen tåler. Et nytt kart gir
en ny sjanse, så ett tungt ark låser ikke resten av økta.

Reglene bor i `lib/mykRotasjon.js` (ren og enhetstestet), og bryteren «Myk
tekstrotasjon» i Utvikler-fanen slår den av for sammenlikning i felt.
Røyk-sjekken måler MIDT I gesten med syntetiske to-finger-eventer — det er det
eneste øyeblikket forskjellen finnes, og den er verifisert i begge retninger.

---

## 2026-09-01 — v6.5.24: Røyktesten cacher Vardåsen-kartet — ingen nettbygging på 3D-PR-er

Kart-byggingen er både den dyreste delen av røyktesten (~2 av jobbens ~6
minutter) og den eneste som kan feile fordi en tredjepart har en dårlig dag:
den henter Overpass og Kartverket WCS. Kartet er samtidig en ren funksjon av
kart-pipelinen og byggeskriptet — det trenger bare bygges når en av dem endrer
seg.

`--kartcache=<sti>` gjør at røyk-skriptet bruker et lagret kart hvis det finnes,
og ellers bygger som før og legger resultatet der. I CI er stien en
`actions/cache`-sti, og nøkkelen er hashet over nøyaktig de filene kartet lages
av: `scripts/build-vardasen-svg.js`, `src/lib/**` og avhengighetstreet i
`package-lock.json`.

**Lockfila må inn UTEN appens egen versjon, og det er ikke en detalj.** Første
utgave hashet fila rå, og CI-kjøringen avslørte det med en gang: samme filtall,
ny hash, uten at én kartkilde var rørt. Prosjektet bumper versjonen i hver PR,
så nøkkelen ville endret seg hver gang og cachen aldri truffet — den ville vært
ren pynt. `laasDigest` fjerner `version` begge stedene den står og hasher
resten, så en `polygon-clipping`-bump (som kan flytte en kystlinje) fortsatt
tvinger en ny bake.

`src/lib/tour3d/**` er UTE av nøkkelen med vilje — 3D-motoren leser kartet, den
lager det ikke, og det er nettopp 3D-PR-ene som trenger et ekte kart. En nøkkel
som tok med tour3d ville bommet på hver eneste kjøring som har nytte av cachen.
Logikken bor i `scripts/kartcache-nokkel.mjs` med tester, og det finnes ingen
`restore-keys`: en delvis treff ville gitt et kart bygget av kode som ikke
lenger finnes, altså sju grønne sjekker på et ark de ikke beskriver.

Cachen sanitetssjekkes før bruk — størrelse og at det faktisk er et SVG. Tallene
er målt: demo-kartet i repoet er 75 kB, det ekte arket 691 kB, og gulvet står på
150. En avbrutt jobb kan ha lagret en halvskrevet fil, og et trunkert kart ville
gitt sju sjekker som feiler på noe som ikke er kodens feil. To huller i
workflowens `paths` er tettet samtidig: `scripts/build-vardasen-svg.js` og det
nye nøkkel-skriptet sto ikke der, så en PR som rørte dem kunne lande uten at
røyktesten så kartet den lagde.

---

## 2026-09-01 — v6.5.23: Kameraet står aldri under terrenget — heller ikke i utforskermodus

Følge-riggen har alltid løftet kameraet over bakken; det er den som gjør at man
ikke plutselig står bak eller inne i et fjell når stien går bratt. Den frie
riggen — 3D åpnet uten tur — hadde ikke noe gulv i det hele tatt. Blikkpunktet
beholder høyden sin når man panorerer, og med polarvinkelen nesten vannrett står
kameraet omtrent i blikkpunktets høyde, så panorerte man inn i en fjellside
eller bare langt nok ut, havnet man under arket og kunne bevege seg fritt på
undersida av kartet.

Gulvet bor nå ett sted, `terrainFloorY` i `cameraRigs`, og begge riggene måler
mot det: terrenget under kameraet pluss 12 meter klaring. Samplingen klemmes til
arket, og det er selve poenget utenfor kanten — en fallback på havnivå der ville
gitt fritt leide under skjørtet, mens kantens egen høyde som gulv lar deg komme
helt ut og se arket fra sida uten å komme under det. Å zoome ut til kantene
vises er fortsatt meningen: gulvet er en høyde, ikke en lenke i planet.

I den frie riggen er løftet en stiv forflytning av HELE orbiten, kamera og
blikkpunkt sammen. Det er det som gjør at det ikke slåss med noe annet der inne:
polarvinkel, asimut og avstand er uendret, så himmelvippens polarlås klemmer
ikke imot og zoomen driver ikke — bildet er det samme, bare et stykke høyere. Å
klemme polarvinkelen i stedet ville slåss med nettopp den låsen, og å klemme
bare kameraets Y ville endret både avstand og tilt bak ryggen på brukeren.
Løftet er hardt oppover og mykt nedover: å stå inne i et fjell i ett eneste
bilde er feilen dette finnes for, mens et hardt fall når man panorerer ut over
en kant ville lest som et rykk i bildet.

---

## 2026-09-01 — v6.5.22: Automatisk påfyll av nabofliser er fjernet — pilene er veien, ikonet ble med

Automatikken lovet det de store kartappene gjør, og gjorde det dårligere. Et
kontinuerlig kart betyr sømløse fliser i alle retninger i det du drar; her betyr
det ett 2 × 2 km-ark til, bygget på 5–30 sekunder fra Overpass og Kartverket, i
den ene retningen dvele-triggeren gjettet på. Avstanden mellom løftet og
leveransen er nettets og kildenes, ikke kodens, så den kunne ikke tunes bort.
De åtte lende-pilene på arkkanten er nå den eneste veien til en ny flis: de sier
hvor, de sier hva det koster, og de bygger ingenting uten et trykk.

Borte er `useAutoNabo` med bryterne «Hent nabokart automatisk» og «Gjør arket
firkantet» (automatikk-varianten), pan-intensjonssporingen, økt-gjerdet og
status-raden i Utvikler-fanen — til sammen fem filer og en røyk-sjekk. «Gjør
arket firkantet» og «Fyll hullene» står igjen som det de alltid var utenfor
automatikken: bannere med kostnaden skrevet på. Kanthåndtakene er ikke lenger
gated på at automatikken er av, så de står nå alltid framme når kartet er
relevant. Gamle nøkler i localStorage (`lende-auto-nabo`, `-firkant`) blir
liggende ubrukt på enheter som har dem; de leses ikke lenger av noe.

Det ene som overlevde er den fine loaderen: flis-ikonet som viser arket i
miniatyr med rutene som bygges blinkende — én, to eller fire, avhengig av
retning og hvor stort arket er. Det ble laget for automatikken og kom aldri inn
i den manuelle utvidelsen, som er der retningen ikke er gjettet men trykket.
Ikonet bor nå i `components/FlisIkon.vue` og fôres av `byggerFlisRetning` fra
`useMapExtend`. Bygginger uten retning — nytt kart ved et søketreff, ombygging i
ny størrelse — beholder spinneren, for der finnes det ingen naboflis og et
ark-ikon ville lovet noe annet enn det som skjer.

---

## 2026-09-01 — v6.5.21: Nordlyset er dempet — det er summen av gardiner som teller

Eieren kjørte demoen i felt og meldte at alle seks stegene ble voldsomme, med
for kraftige bånd. Diagnosen er at styrken er regnet PER GARDIN mens det man ser
er SUMMEN: blandingen er additiv, et sterkt nordlys tegner sju gardiner over en
bue på 150°, og de overlapper. Ved full styrke lå toppen av én enkelt gardin på
alfa ≈ 0,55, så to som krysset klippet i alle tre kanalene — og et klippet grønt
er hvitt. Det er derfor «Svært sterkt» kom ut som en flat lysvegg i stedet for
et draperi med struktur.

Fire skruer, alle i samme retning. Grunnivået i fragment-shaderen er halvert
(0,48 → 0,24). Styrkekurven har fått komprimert topp (`0,34 + 0,50·p/65` mot
`0,30 + 0,70·…`) — gulvet fra v6.5.16 står urørt, for det svakeste steget skal
fortsatt være synlig, og det er hellingen som er slakere. Sidekantene på hver
gardin er lange: platået er nede fra 56 % til 32 % av bredden, så nabogardiner
møtes kant mot kant framfor full styrke mot full styrke. Og strålene og
lysbølgen har mindre utslag, fordi de er struktur og ikke styrke — toppene deres
kom oppå både hverandre og naboen. Forskjellen mellom svakt og sterkt bæres
fortsatt av farge, høyde, buebredde og antall, som er lettere å lese enn
lysstyrke. Taket er pinnet i en test med begrunnelsen, så ingen skrur det opp
igjen uten å møte den.

---

## 2026-09-01 — v6.5.20: Overlegget i 3D holder seg unna navigasjonssøyla

Røyktesten i CI kjørte de nye kontrollene mot det ekte Vardåsen-arket for første
gang og fant to ting. Den ene er ekte: navigasjonssøyla ligger absolutt plassert
på høyre kant, og flyt-innholdet i 3D-overlegget la seg under den — infokortet
er sentrert med inntil 86 vw, så på et smalt vindu havnet «alle N» i et
stjernebildekort under zoom-skyven og var ikke til å trykke på. Polstringen er
lagt på ROTEN av overlegget og ikke på hver rad: absolutt plasserte barn
(lerretet, himmelkompasset, søyla selv) måler mot padding-boksen og står stille,
mens hver flyt-rad rykker inn i én operasjon — også de som ikke kolliderer i dag,
som POI-panelet, der 60 vh med nålegrupper vokser rett inn i søylas bånd. Den
andre var sjekken selv: den fylte zoom-skyven med et fast «0,8», men hvor skyven
STÅR ved start følger arkets størrelse og hva forrige sjekk etterlot, og på det
ekte arket sto den allerede på 0,757. Skyven virket; sjekken målte et lite steg
opp og kalte det stillstand. Den går nå fra ende til ende, som ikke antar noe om
utgangspunktet.

---

## 2026-09-01 — v6.5.19: Zoom-skyv og retningsrose for desktop, i både kart og 3D

Uten hjul fantes det ingen enkel vei til å zoome, og i 3D fantes det ingen vei i
det hele tatt til å tilte landskapet — `settBlikkHoyde` bor i vippe-regimet og
rekker bare fra horisonten og opp. To kontroller er lagt til langs høyrekanten,
begge bak `(hover: hover) and (pointer: fine)`: en loddrett `ZoomSkyv` med
pluss/minus, og en `RetningsRose` som bærer BEGGE retningsaksene i én rund flate.
Rosa er himmelhvelvet sett ovenfra — senter er rett opp, randen er rett ned,
horisonten er den stiplede ringen imellom — så azimut og høyde er ikke to skyver,
men én retning på en kule. I kart-modus faller høyden bort og skiva snurrer i
stedet, med nåla mot nord og dobbelttrykk som nullstiller. En «kube» à la Blender
ble vurdert og forkastet: den snakker om et objekt sett utenfra, mens man her står
PÅ kartet og ser ut, og den har ingen naturlig tastaturbetjening. Regnestykket bor
i `lib/navKontroller.js`, som er rent og har fjorten tester — zoomen er
logaritmisk, så hver dobling får like mye vei. `freeRig` har fått
`settBlikkRetning`, som velger regime selv og setter polarlåsen FØR vinklene, samt
`settAvstand`/`avstandsGrenser`; `usePinchZoom` har fått `zoomTil`/`zoomGrenser`.
De to `<input type="range">`-ene under rosa er ekte og betjenes med tastatur — de
ligger oppå med `opacity: 0` og `pointer-events: none`, ikke `sr-only`, så de
beholder en ekte boks. `Tour3dBlikkSkyv.vue` er erstattet av rosa, som arver
`blikk-skyv`-klassen slik at røyk-sjekken fortsatt måler noe. Tekstskala-skyven i
kartet er lagt bak en «A»-knapp, så høyrekanten ikke blir et instrumentbord. Og
søyla står 34 px innenfor viewportkanten: de åtte lende-pilene dokker i et bånd
der ute, og den høye søyla dekket nordøst-dokka. Røyktesten fanget det med
elementFromPoint — «1 av 8 lende-piler ligger under noe annet» — som er nøyaktig
det den sjekken ble laget for.

---

## 2026-09-01 — v6.5.18: Mindre farge i det sterke nordlyset, og en lukk-knapp som blir stående

Rødt og fiolett er halvert i de to sterkeste trinnene. Andelene ble skrudd opp i
v6.5.16 fordi utoningen i fragment-shaderen maskerte dem bort, og da den
maskeringen forsvant i v6.5.17 traff de fullt ut: felttest meldte at «Sterkt» og
«Svært sterkt» ble voldsomme. Rødt står nå på 0,21 ved 45 % og 0,45 ved 72 %,
fiolett på 0,18 og 0,30 — nok til å fortelle at nordlyset står høyt, ikke nok til
å overta det. Terskelene er urørt: et svakt nordlys er fortsatt grønt og bare
grønt. Kildeteksten ved siden av X-en i nordlyspanelet er dessuten fjernet. Alle
cellene i pilla er `shrink-0` og pilla er `overflow-hidden`, så en lang
demo-tekst dyttet lukk-knappen forbi klippekanten — «Rett over hodet» hadde ingen
X i det hele tatt. Merket er nå ett kort ord i «Nordlys»-etiketten øverst til
venstre, i cellen som ikke vokser, med full NOAA-attribusjon i tittelen.
Demo-merkingen står fortsatt, som røyktesten krever. Til sist er nordlyspanelet
og den grønne demolinja flyttet ØVERST i nattoverlegget, rett under søkefeltet, i
stedet for under infokortet. De sto der værraden står om dagen, men et
stjernebildekort er en høy, rullbar tekstflate — nordlyset havnet derfor midt på
skjermen med demolinja klemt inn foran seg. Sammenlikningen med værraden holdt
ikke: værraden er skjult i nattmodus og nordlyset finnes bare der, så de to deler
ikke plass i praksis, og da skal varselet stå først.

---

## 2026-09-01 — v6.5.17: Nordlyset springer ikke lenger ut av ett punkt

Med ovalen rett over hodet ble den øvre kanten av gardinene eksakt 90 grader, og
der er radien i asimutretningen cos(h) altså null: hele toppkanten kollapset til
ett og samme punkt i senit, uansett hvilken asimut gardinen sto i. Alle sju
strålte derfor ut av ett felles perspektivpunkt, som leses som en tegnefeil
fordi det er en. Et ekte nordlys i magnetisk senit gir riktignok en korona med
stråler som peker mot betrakteren, men den koronaen har spredning og struktur —
ett matematisk punkt har ingen av dem. Taket står nå på 74 grader, og
forskjellen mellom «rett over hodet» og «nesten rett over hodet» er ikke lesbar
på en skjerm.

Samtidig har båndene fått mer spill. Foldene forplanter seg nå oppover gardinen
i stedet for å svinge som en stiv plate, og utslaget vokser med aktiviteten. Det
som faktisk leses som dansende nordlys er likevel lagt i LYSET og ikke i formen:
to lysbølger løper langs båndet i motsatt retning, med en periode på noen
sekunder. En gardin som fysisk svinger så fort ville sett ut som en
animasjonsfeil, mens en lysstyrke som bølger langs den er nettopp det man ser i
et kraftig utbrudd — og derfor dempes den bort i svake bånd, som står nesten
stille.

---

## 2026-09-01 — v6.5.16: Nordlyset kan faktisk ses

Nordlyset fra v6.5.15 var teknisk riktig og praktisk usynlig. Fire feil dro i
samme retning, og den viktigste var en blandingsfeil: fargen ble premultiplisert
med alfaen i shaderen samtidig som three sin additive blanding ganger med den én
gang til, så et bånd med alfa 0,07 kom ut på 0,005 — altså ingenting. I tillegg
lå portene for rødt og fiolett nøyaktig der utoningen var null, slik at begge
fargene ble multiplisert bort og nordlyset var grønt uansett styrke;
strålefrekvensen ga tretti striper over en gardin på 31 grader, som leses som
skanlinjer og ikke som stråler; og styrken var lineær fra null, så de svakeste
stegene i demoen aldri kom over terskelen for hva et øye ser på en skjerm.
Styrken har nå et gulv, og forskjellen mellom svakt og sterkt bæres av farge,
høyde, buebredde og antall gardiner i stedet. Et svakt nordlys tegnes som en
diffus bue uten stråler, som er det et svakt nordlys faktisk er, og hver gardin
har fått sin egen topphøyde og en bølget underkant så de sju ikke står som en
mur. Demoteksten sier nå hvor på himmelen båndet står, siden et svakt nordlys
lavt i nord ligger under blikket nattmodus åpner med.

---

## 2026-08-31 — v6.5.15: Nordlys på natthimmelen

Slår du på natt i 3D, henter Lende nordlysvarselet fra NOAAs OVATION-modell og
legger grønne gardiner over den nordlige himmelen. Formen er loddrette stråler
som folder seg langsomt — nordlyset følger jordas magnetfeltlinjer, og det er
derfor strålene er parallelle — med fargene lagt etter høyde: grønt fra oksygen
rundt 120 km, rødfiolett over 200, blåfiolett frynse nederst i sterke bånd.
Additiv og gjennomsiktig, så stjernene skinner gjennom. Ikke fotorealisme; det
er samme mål som med puff-skyene, en form som er gjenkjennelig i BEVEGELSE.

Gardinene står der nordlyset faktisk står. Hvor høyt over horisonten de henger
regnes ut av hvor langt nord ovalen ligger i kveld — lest av selve målingen og
ikke av Kp — og av at lyset kommer fra rundt 120 km. Fra Tromsø kan det fylle
senit; fra Sør-Norge ligger det lavt i nord; og er ovalen så langt unna at
jordkrumningen skjuler den, tegnes ingenting. Første utgave lot gardinen
kollapse til null høyde når ovalen sto rett over hodet, fordi nedre og øvre kant
ble regnet fra samme avstand; testen fant det, og ovalen har nå bredde.

Panelet øverst er speilbildet av værraden, med samme pilleform og samme X: styrke,
sjanse der du står, skydekke, Kp og solvindfart. Skydekket er med fordi det
avgjør — «Sterk» gjennom et tett skylag sender folk ut i kulda for ingenting — og
det tas fra MET-varselet vi allerede har, uten et nytt kall. Alle fire
endepunktene er MÅLT (`npm run probe:nordlys`), ikke gjettet: CORS «*» og ingen
User-Agent-krav, så ingen Worker-rute trengs; solvinden hentes fra
summary-filene på under 1 kB framfor rtsw på 2,6 MB; og rtsw-arrayet er ikke
tidssortert, så siste rad kan være et døgn gammel. Varselet pakkes IKKE offline,
av samme grunn som værvarselet: utdatert betyr feil, ikke bare mindre presist.

Nordlys-demo i Utvikler-fanen går gjennom styrkene, 14 s hver, og finnes av en
sterkere grunn enn vær-demoen: et synlig nordlys over Sør-Norge er noen netter i
året, så uten den kan laget i praksis ikke prøves — og aldri i CI.

---

## 2026-08-31 — v6.5.14: Tyren, Ørnen og Nordlige krone på natthimmelen

Tre nye stjernebilder, valgt etter hva som faktisk står høyt nok over en norsk
horisont. Tyren fordi Orions eget infokort allerede pekte på Aldebaran uten at
det fantes en figur å peke på; Ørnen fordi Sommertriangelet manglet sitt tredje
hjørne mens Lyren og Svanen sto tegnet; Nordlige krone fordi den er en liten,
tydelig halvsirkel som kulminerer på 57° i Oslo og 48° i Tromsø. Store hund ble
vurdert og forkastet i samme runde: Sirius er himmelens lyseste stjerne, men
figuren kulminerer på 13° i Oslo og 4° i Tromsø, og med 60 %-regelen i
`MIN_ANDEL_OPPE` ville lista lovet noe man ikke kan se.

Magnitudegrensa var ikke til hinder — baken henter figurstjerner uansett
lysstyrke — så Hyadene og ørnevingene kom inn av seg selv; katalogen vokste fra
173 til 191 stjerner. Figurene er hentet ut av den innbakte fasiten framfor å
tegnes på frihånd, og Tyrens hals er bevisst utelatt som telefonskjerm-
forenkling. Elnath deles med Kusken, slik Alpheratz deles av Pegasus og
Andromeda. Kryss-lenkene er skrevet inn begge veier — Orion peker på Tyren,
Lyren og Svanen på Ørnen, Bjørnevokteren på kronen — mens snarveiene i
infokortet ordner seg selv, siden `naboerFor` måler vinkelavstand: kronen og
Bjørnevokteren finner hverandre på 14°. Aldebaran, Altair og Alphecca er ikke
lenger løse stjerner, så teksten om dem er flyttet inn i figurene og Tau, Aql og
CrB er ute av `STJERNEBILDE_NAVN`. Wikipedia-adressene kunne ikke prøves herfra
— no.wikipedia er sperret fra utviklingsmiljøene — og er bekreftet av eieren.
Tyren var innom astrologi-artikkelen «Tyren (stjernetegn)» underveis, og det er
notert i lenke-proben: adressen svarte, så en probe som bare måler status ville
godtatt den. En lenke som svarer er ikke det samme som en lenke som er riktig.

---

## 2026-08-31 — v6.5.13: «Orions belte» finner Orion

Orions belte er ikke en egen konstellasjon — det er δ Mintaka, ε Alnilam og
ζ Alnitak, altså én av kjedene inne i Orion, og Lende har tegnet den siden
figuren kom inn. Men himmelsøket kjente bare «Orion», stjernenavnene og
Bayer-betegnelsene, så nettopp det ordet folk flest bruker om den delen av
himmelen de kjenner best ga null treff. Et søk som ikke svarer ser ut som at
figuren mangler. `FOLKENAVN` i `stjernebildeInfo.js` er en kort tabell med
navn på FIGUREN som ikke er figurens eget navn, nøklet på formasjons-id-en som
resten av prosaen: «Orions belte» og de nordiske folkenavnene Jakobsstaven og
Frøyas rokk peker på Orion, «Store bjørn» på Karlsvogna, som er asterismen
inne i Ursa Major. Ingen data er bakt om, og lista lover fortsatt bare det som
faktisk tegnes — Orion er en vinterfigur og dukker opp i søket først når den
står over horisonten.

---

## 2026-08-30 — v6.5.12: HTML strippes ut av kulturminne-tekstene

Kulturminnesøk-tekstene er skrevet av brukere i et felt som slipper gjennom markup, og API-et leverer den rått — beskrivelsen av Charlottenborg gård på Jeløy kom ut med et synlig «<br />» på hver eneste linje, altså uleselig uten at noe var galt med hentingen. `lib/htmlTekst.js` er nå den ene stripperen: `<br>` og blokk-tagger blir ekte linjeskift (avsnitt får tom linje, listepunkter ett skift), `<img>` forsvinner sammen med linja den sto på, og all annen formatering — fet, kursiv, farger, fontstørrelse, lenker — mistes stille mens teksten består. Entiteter dekodes først, så en dobbeltkodet kilde ikke slipper unna. Begge kildene går gjennom den: brukerminnene (`cleanBeskrivelse`, titler og bildetekster) og de fredede minnene fra WFS-en (`splitInformasjon`, navn).

Rute-røyktesten fikk samtidig en fiks som ikke handler om kulturminner: «Fritt lende: lagret ark lastes UTEN nettverk» seedet IndexedDB fra «/», og siden sjekken rett før setter `lende-last-mode` til 'rute', ble den lasten boot-gjenopptatt til ruteplanleggeren — som henter OSM-fliser. Flisene var fortsatt i lufta når rute-avskjæringen ble satt opp og lander som «eksterne kall» i en sjekk om noe helt annet: rødt i CI, grønt lokalt. Seedingen skjer nå fra /tegnforklaring, som verken har boot-hook eller fliser.

Bildet i detalj-skuffen er en lenke til Kulturminnesøks eget opphav og pakkes ikke med i offline-fila, så uten dekning sto det en brukket ramme midt i kortet og leste som at kortet var ødelagt. Figuren fjernes nå i sin helhet når bildet ikke lastes, og flagget nullstilles når skuffen bytter kulturminne så neste minne ikke arver feilen fra forrige.

---

## 2026-08-30 — v6.5.11: Den døde DOM10-fallbacken er ute

`hoyde_dom10_33` — appens tredje DEM-endepunkt, DOM 10 m som siste utvei — er
fjernet fra `WCS_ENDPOINTS`. Den svarer «*** UKJENT APPLIKASJON *** Applikasjon
'/skwms1/wcs.hoyde-dom10_33' er ukjent», målt av Svalbard-proben som spurte den
underveis. Den lå serielt ETTER de to hedgede DTM-ene, så hvert kart-bygg der
begge feilet betalte en ekstra round-trip og et 15 s klient-tak på nøyaktig den
stien der brukeren allerede venter lengst — samme kostnad som de tre gjettede
DTM-1m-coveragene som ble trimmet i v8.10.18, bare med en tjeneste som en gang
faktisk fantes. Det er lærdommen som er skrevet inn over lista: et endepunkt er
ikke sant fordi det var sant en gang, så både tillegg og trimminger skal måles
først, og proben er verktøyet.

Sletting uten en test er en sletting som blir angret i god tro, så
`demFetcher.timeout.test.js` låser at fetch treffer nøyaktig to endepunkter og
at ingen av URL-ene inneholder «dom10». Den er verifisert i BEGGE retninger:
grønn på riktig kode, rød når endepunktet settes tilbake. Fallback-testen teller
nå 25 s i stedet for 40, siden de to gjenværende kjører hedget og er avgjort
innen 19. Det andre funnet fra Svalbard-undersøkelsen — at pipelinen fabrikkerer
et syntetisk ark i stillhet utenfor Kartverket-dekning — står bevisst igjen som
et eget valg, ikke som et biprodukt av en opprydning; CLAUDE.md-seksjonen sier
hvorfor og hva de to veiene koster.

---

## 2026-08-30 — v6.5.10: Svalbard-undersøkelsen skrevet ned og lagt død

Proben fra v6.5.9 kjørte, og svaret er skrevet inn i CLAUDE.md framfor å bli
liggende i en Actions-logg som ruller ut av rekkevidde. Hovedfunnet er at det
IKKE finnes noen WCS for Svalbards høydedata: Geonorge har «Svalbard DTM 5/20/50»
og «Høydereferansemodell på Svalbard», men alle fire som GEONORGE:DOWNLOAD. Det
betyr at `demFetcher.js` ikke kan få en fjerde linje i `WCS_ENDPOINTS` — dette er
en bake, som N50-flisene, og mekanismen finnes allerede i `geonorgeN50.mjs`. To
antakelser fra utredningen ble dessuten motbevist av målingen: Terrarium over
Svalbard har ekte detalj ned til minste piksel og er ikke GMTED2010, og UTM32 er
ikke sperren jeg trodde — 0,31 % skalafeil ved Longyearbyen er på linje med det
Øst-Finnmark allerede lever med, så de 35 kallstedene til `wgs84ToUtm32` trenger
ikke røres. Seksjonen bærer også de målte negativene, så ingen prøver de samme
fire gjettede tjenestenavnene om igjen.

Eieren har lagt ønsket dødt inntil videre, så ingenting er bygget og ingen kode i
kart-pipelinen er rørt. To funn står igjen som åpne og gjelder uansett om
Svalbard blir noe av: `hoyde_dom10_33`, appens tredje DEM-fallback, er død og
svarer «UKJENT APPLIKASJON» — hvert kartbygg som når den betaler en round-trip
til en tjeneste som ikke finnes — og utenfor Kartverket-dekning fabrikkerer
pipelinen i stillhet, fordi WCS-feil gir syntetisk DEM og Terrarium-fyllet
eksplisitt hopper over syntetiske kilder. Proben beholdes med resultatene i
filhodet og med sin egen kjente svakhet notert: den rapporterer ✓ for et
HTTP 200-svar som bærer en feil-XML i kroppen.

---

## 2026-08-30 — v6.5.9: En probe som spør hvem som har høydedata for Svalbard

`demFetcher.js` kan tre endepunkter, og alle tre er fastlands-Norge. Over
Svalbard faller pipelinen derfor gjennom til `buildSyntheticDEM` — én gaussisk
haug på 100 m — og `createMapFlow` hopper eksplisitt over Terrarium-fyllet for
kilder som starter med «synthetic». Feilen er altså ikke en feilmelding, men et
kart som ser ekte ut og er oppdiktet. Kildene kan ikke prøves der spørsmålet
stilles: kartkatalog-, wcs-, wms-geonorge og geodata.npolar.no svarer alle 403
fra utviklings-sandkassene. Derfor en MÅLING og ikke en hypotese, etter mønster
av `probe-himmelkart.yml`: `npm run probe:svalbard` spør Geonorges kartkatalog
og NPIs ArcGIS-katalog om hva som FINNES, prøver GetCapabilities mot hver
kandidat, og gjør så én ekte GetCoverage over 2 × 2 km ved Longyearbyen gjennom
appens egen `fetchWCSDtm` — ikke en parallell klient, så det som måles er det
pipelinen faktisk ville gjort. Den rapporterer celler, oppløsning, høydespenn og
noData-andel, for et 200-svar er ikke dekning: en tjeneste kan svare pent med et
rutenett der hver celle er noData. Vinneren får to oppfølgingsspørsmål —
`RESPONSE_CRS=25832`, som avgjør om Svalbard kan mates gjennom dagens
UTM32-rør uten å røre de 35 kallstedene til `wgs84ToUtm32`, og et andrepunkt ved
Ny-Ålesund, som ligger i sone 32 der Longyearbyen ligger i 33. Proben skriver
ingenting og feiler aldri; utskriften er hele leveransen.

Siste trinn måler Terrarium på 78°N, og det trinnet gikk gjennom to forkastede
utgaver som begge er verdt å kjenne. Å telle bit-identiske nabopiksler fanger
bare nearest-neighbour-oppskalering — resamples en grov modell bilineært, får
hver piksel sin egen lille verdi og målingen melder «ekte detalj» om en modell
som ikke har noen. Å lete etter perioden i andrederiverte var riktig idé med
ubrukelig estimator: den maksimerer over k, og med 16 grupper vinner støyen, så
den landet på taket i søket for hver eneste flis. Det som virker er
variogrammet, altså RMS-høydeforskjell ved økende avstand: ekte terreng er
omtrent fraktalt med stigning 0,5–0,8 i log–log helt ned til én piksel, mens
interpolerte data er stykkevis lineære under blokkstørrelsen og derfor
brattere. Målt fra sandkassa — AWS er ikke sperret — gir Svalbard-flisene
stigning 0,53 ved 16 m og 0,56 ved 4 m, altså ingen interpolasjonsknekk i det
hele tatt. Det motsier antakelsen om at Terrarium bare har GMTED2010 (~230 m)
der oppe, og gjør den til en reell kandidat framfor bare en nødløsning. Ingen
kode i kart-pipelinen er rørt.

---

## 2026-08-30 — v6.5.8: Sol opp og sol ned, øverst i solkortet

Infokortet for sola sier nå når hun står opp og når hun går ned, og det gjelder
ARKET som er åpnet — lat/lon er kartets midtpunkt, ikke der telefonen tilfeldigvis
befinner seg. Tidene står øverst, før prosaen, fordi de er noe man slår opp mens
resten er noe man leser.

METs Sunrise-API ble ikke brukt, og begrunnelsen er sterkere her enn den var for
`erNatt` i v6.1.0: tidene er akkurat det man vil vite på vei ut, altså ofte etter
at dekningen tok slutt. Et oppslag som feiler på fjellet er verdiløst nettopp der
spørsmålet stilles. Vi har solas posisjon lokalt fra før (Meeus), og tidene er
bare det tidspunktet den posisjonen krysser en høyde vi allerede har definert.

METODEN ER Å SØKE OG IKKE Å LØSE LIKNINGEN. Den lukkede formelen (Meeus 15.1)
antar at solas deklinasjon står stille gjennom døgnet, og bryter sammen nær
polarsirkelen der den nettopp ikke gjør det. `solTider` sampler i stedet høyden
gjennom døgnet og halverer seg inn på hvert fortegnsskifte. Det koster noen
hundre evalueringer — ingenting for et kort som tegnes én gang — og polardøgnet
faller ut av seg selv: finnes ingen kryssing, er sola enten oppe eller nede hele
døgnet, og høyden ved midnatt sier hvilken. Kortet skriver da «midnattssol» eller
«mørketid» framfor å stå tomt. Overgangsdøgnene, der bare den ene kryssingen
finnes, viser det ene som er sant.

MÅLT MOT YR: eieren leste av Stormoen i Drammen 30. august — opp 06:10, ned
20:28. Vi gir 06:09 og 20:28. Det ene minuttet er avstanden mellom Yrs punkt og
arkets midtpunkt, og det tallet er ankeret i testen. Resten av testene er
invarianter som holder uansett sted og dato: at tidene FAKTISK er kryssingene,
at sola er nede før oppgang og oppe etter, at dagen er lengst ved solverv, og at
Tromsø får ti uker midnattssol og sju uker mørketid. Et enkelt anker kan treffe
ved flaks; en invariant over hele året fra Oslo til Tromsø kan ikke.

Merk at døgnvinduet er det LOKALE, altså telefonens tidssone — som er sånn Yr og
METs tabeller leses. Første utgave av polardøgn-testen pinnet datoen for
overgangsdøgnet og var derfor grønn i Oslo og rød i CI, som kjører i UTC.

---

## 2026-08-30 — v6.5.7: Solkartet er målt, og proben spør om ett legeme om gangen

Sola fikk et ekte overflatekart, og veien dit avdekket en feil i proben som
gjorde den ubrukelig. Første kjøring med sola i kandidatlista ble ratebegrenset:
nesten alt fra Jupiter og nedover kom tilbake som HTTP 429. Det er nøyaktig det
skriptets egne kommentarer advarer om fra runde to — en probe som blir
ratebegrenset måler ingenting — bare med fem legemer i lista i stedet for fire.
`--probe sol` begrenser nå til ett legeme, som tar spørsmålene fra rundt seksti
til rundt åtte, og en 429 gir ett forsøk til etter fem sekunder. Forskjellen på
«filen finnes ikke» og «vi spurte for fort» er hele forskjellen på en måling og
en gjetning, og uten den leste hele kjøringen som om ingen kilde svarte.
Workflowen har fått en legeme-input, så den kan kjøres for ett legeme fra
Actions-fanen — også fra mobil.

Med den rene kjøringen kom svaret: Solar System Scopes sol-tekstur svarer på
213 kB under CC BY 4.0, og navnemønsteret som er bevist for Mars, Jupiter, Saturn
og månen holder også her. «Sun texture map» og «Solar surface texture» finnes
ikke, og ingen av de tre sol-kategoriene ga kandidater. Attribusjonen på /om er
utvidet — det er et vilkår for CC BY, ikke en høflighet.

Det er verdt å si hva kartet ER: et STILISERT solkart, ikke et fotografi. Commons
har rikelig med SDO- og SOHO-opptak, men de er alle skivebilder av sola sett
forfra, og en globe trenger et equirektangulært kart. Den lokalt tegnede
granulasjonen står derfor fortsatt i tabellen, og det er ikke en rest: sola har
ingen lyssetting å falle tilbake på, så uten den er den en flat skive i én farge
den dagen fila mangler. Testen holder den invarianten fast, siden feltet nå ser
overflødig ut ved siden av en `tekstur` som er satt.

---

## 2026-08-30 — v6.5.6: Sola er det femte legemet, og den står under terrenget

Eieren savnet sola som noe man kan åpne som nærbilde i nattmodus, og spurte om
den kunne ligge under landskapet — som i skjermbildet, der arket er en stripe
midt på skjermen med tomt mørke over og under. Svaret er at den gjør det helt av
seg selv: om natta ER sola under horisonten, altså under føttene dine, og
terrengarket er endelig. Vi tegner den derfor der den faktisk står, og da havner
den nedenfor landskapet uten at noe må jukses. Åpner du nattmodus midt på dagen,
står den derimot oppe i øst, og det er den samme regelen. Invarianten som gjør
3D til å stole på — alt du ser står der det faktisk står — er altså ikke rørt.

Det krevde én ny ting av kamerariggen. `seMot` kunne bare rette blikket fra én
grad under horisonten og oppover: over horisonten er det HIMMELVIPPEN som bærer
høyden, og den går bare én vei. Under horisonten er det i stedet ORBITEN som må
bære den, ved å heve kameraet og se ned — nøyaktig den bevegelsen man gjør når
man drar for å se kartet ovenfra. `polarForHoyde` er den regelen, og de to
regimene kan aldri være i bruk samtidig: enten står orbiten på taket og vippen
bærer høyden, eller så er vippen null og orbiten bærer den.

Sola er med i søkelista HELE DØGNET, og er det ene legemet som er det. Den står
øverst, den er merket med et strøket SVG-ikon i stedet for ☀️ — emojien tegnes av
systemets font i full farge, og i en liste man leser i mørket ville den vært det
eneste som lyste — og undertittelen sier hvilken side av horisonten den er på.
«42° under horisonten» og ikke «−42° over horisonten»: fortegnet bæres av ordet,
for det er det som leses av en som står ute.

Globen bryter mønsteret på to måter, og begge er skrevet inn i tabellen framfor i
en ny fil. Den LYSER SELV: det finnes ingen nattside, så retningslyset er av og
teksturen tegnes som egenlys. Det holdt ikke å skru ambient til fullt — den
diffuse BRDF-en i MeshStandardMaterial deler på π, og målt i Chromium kom en lys
gul sol ut sennepsbrun. Randmørkningen (Eddingtons 0,4 + 0,6·μ) er lagt på i
samme slengen; den er ikke pynt, men det ene trekket som skiller sola fra en
lampe. Og den har INGEN FASTE TREKK: en solflekk lever noen uker og driver med
rotasjonen, så de navngitte stedene er BREDDEGRADER — flekkbeltene rundt ±16°,
ekvator og polområdene — som er der differensiell rotasjon er å se, altså akkurat
det en kule kan vise og en skive ikke kan.

Fotografiet mangler med vilje: kilde-URL-er skal måles og ikke gjettes (v6.3.0),
og hostene er sperret fra utviklingsmiljøene. Overflaten tegnes derfor lokalt.
Av samme grunn er SNL- og Wikipedia-lenkene for sola et FORSLAG og ikke en
måling — «Sola» er også en kommune i Rogaland — og `probe-himmellenker` har fått
kandidatene inn så CI kan si hvilken som er artikkelen om stjerna.

Utvikler-bryteren løfter fortsatt bare de fire andre. En tvungen sol ville vært
selvmotsigende: hele poenget med den er at den står der den står.

---

## 2026-08-30 — v6.5.5: De røde båndene i 3D var siste strek i hvert linjebuffer

Eieren meldte høydekurver som ikke følger terrenget — snorrette røde bånd tvers
over arket, fra Stormoen i Drammen og fra Stetind i Narvik, og i ett tilfelle
svevende i lufta over horisonten. Det avgjørende i bildene var ikke hvor linjene
lå, men hvor MANGE det var: nøyaktig to, i alle fire skjermbildene, og med hver
sin strektykkelse. `contourLines` bygger nøyaktig to `LineSegments2` — én for
vanlige kurver (2,2 px, opasitet 0,55) og én for tellekurver (3,2 px, 0,9) — og
tykkelsene i bildene stemte med begge. Én bom per buffer, ikke en feil i dataene:
en void-rampe eller et flatt platå i DEM-en ville gitt mange spøkelseslinjer
spredt utover, ikke to.

Det er den samme driver-feilen som ble funnet i v6.3.11, i en fil som ikke fikk
fiksen. `LineSegmentsGeometry` legger start og ende i samme interleavede buffer,
24-byte stride med `instanceEnd` 12 byte inn, så for den SISTE instansen slutter
`instanceEnd` nøyaktig på bufferets siste byte. Spesifikasjonen tillater det; en
driver som regner kravet som `offset + stride·n` finner 12 byte for lite og
leverer nuller — og null i tre floats ER world-origo, altså midt på kartet i
havnivå. Siste kurvestrek blir derfor en rett linje fra der kurven sluttet og
tvers over arket. Det forklarer samtidig hvorfor v6.3.11 leste symptomet som at
en strek MANGLET: i stjernehimmelen er origo kuppelens sentrum, altså kameraets
egen posisjon, så den bomme streken peker rett mot betrakteren og kollapser til
ingenting. Samme feil, to helt ulike symptomer, fordi origo betyr noe forskjellig
i de to scenene.

Regelen bor nå i `lib/tour3d/linjeSegmenter.js` og ikke i én kommentar ett sted:
den gjaldt fire buffere, og bare ett av dem hadde den. Kurvene, stinettet, vegene
og de svake stjernebilde-strekene går alle gjennom den, og `instanceCount` settes
til de ekte segmentene så slacken aldri tegnes — en strek fra origo til origo er
ikke ingenting når `LineMaterial` har bredde i piksler. Feilen er per
konstruksjon usynlig i CI, i enhetstester og i røyktesten, siden SwiftShader og
desktop leser innenfor spesifikasjonen; testene holder derfor fast mekanikken, og
en egen sjekk feiler om et nytt buffer kaller `setPositions` direkte igjen.

---

## 2026-08-30 — v6.5.4: Fotografiet ligger der navnene står, og Saturn har ringene sine

Eieren meldte to ting fra natthimmelen, og de viste seg å ha samme rot i den ene
og samme fil: «Den store røde flekken» sto midt på Jupiter uten noen flekk under
seg, og Saturn sto uten ringer selv om Om-siden lover dem. Det første var ikke en
tekst-feil, men en tekstur-feil. `SphereGeometry` legger u = 0,25 på den vertexen
som vender mot kameraet, mens et equirektangulært kart har nullmeridianen sin på
u = 0,5 — så kula viste kartets lengdegrad −90 der merkelappene sa 0. Hele
overflaten lå en kvart omdreining ved siden av navnene sine, på alle fire
globene. Månen bar den samme feilen uten at noen så den: en måne dreid 90° er
fortsatt en måne. Teksturen forskyves nå 0,25 i u, og målt i det bakte kartet
ligger den røde flekken på lat −21,7 / lon −47,5 — merkelappen er flyttet dit,
med et notat om at tallet er målt i FOTOGRAFIET og må måles på nytt om
teksturkilden byttes. Flekken er for øvrig lakse-oransje og ikke rød i Cassinis
mosaikk fra 2000; den bleknet gjennom 1990-tallet, og «rød» er et navn fra
1800-tallet.

Ringene manglet av en beslektet grunn: aksehellingen sto på holderens Z-akse,
altså en RULL om synslinja. En rull kan per konstruksjon ikke åpne et plan man
ser inn i kanten på — ringnormalen fikk z-komponent 0,000 uansett hvilken helling
tabellen oppga, så shaderen kjørte, `harRinger` var sann, og på skjermen sto en
blek Jupiter. Hellingen tipper nå polen MOT betrakteren (holderens X), og
åpningsvinkelen blir lik hellingen: Saturns 26,7° gir ellipsen alle kjenner igjen.
Hvilken vei aksen lener seg i forhold til synslinja følger av årstiden på
planeten, og den modellerer vi ikke — da er «mot betrakteren» det ene valget som
gjør tallet i tabellen synlig, av samme slag som at måneskiva på himmelen tegnes
tre ganger for stor. Brukerens breddegrads-drag flyttet samtidig fra kula til
holderen, ellers ville Saturn vridd seg ut av ringer som sto stille. Begge
invariantene er låst i testene, og aksen — ikke bare vinkelen — holdes fast.

---

## 2026-08-29 — v6.5.3: Chipen forsvinner når posisjonen er funnet

«Finner posisjonen din …» ble stående etter at GPS-prikken var tegnet i kartet.
Flagget ble bare nullstilt av bygge-stien, så et trykk som BARE startet GPS —
altså den vanligste handlingen i modusen — lot chipen bli liggende for alltid,
med posisjonen tydelig markert bak den. Nå nullstilles den når fixen faktisk
lander. Unntaket er mens `byggNaarFix` venter på en god nok fix: da eier den
flagget, og chipen skal stå til den har bestemt seg, ellers ser skjermen ferdig
ut midt i en vurdering.

**Og en layout-feil med en lærdom i seg.** Teksten brakk midt i ordet —
«Finner posisjo-nen din». Chipen var `left-1/2` med `-translate-x-1/2`, og for et
absolutt posisjonert element er tilgjengelig bredde alt fra venstrekanten og ut.
`left: 50%` gir derfor shrink-to-fit bare HALVE skjermen å regne med — 215 px på
en vanlig telefon — og `max-w` slo aldri inn, fordi den halve plassen var den
bindende begrensningen hele tiden. Med `left-0 right-0 mx-auto w-fit` er hele
bredden tilgjengelig. Målt på 360, 412 og 430 px: teksten står på én linje overalt,
chipen er 233 px og sentrert.

Røyk-sjekken er verifisert i BEGGE retninger — den er rød med fiksen skrudd av,
med meldingen «chipen står igjen».

---

## 2026-08-29 — v6.5.2: Fritt lende åpner på kartet, ikke på arket

Arket i Fritt lende er kvadratisk, og en telefon er høy og smal. Visningen la
seg etter BREDDEN — «se hele arket» — så kartet ble en firkant med et stort tomt
felt over og under, og posisjonen din lå under midten. Man så mindre kart enn
skjermen hadde plass til, på et ark som er 2 × 2 km nettopp fordi det skal leses
i farta.

**Åpningsvisningen dekker nå viewporten i stedet.** `dekningsSkala` i
`lib/frittLende.js` er forholdet cover/contain pluss litt margin, så en arkkant
ikke dukker opp av at man panorerer et lite stykke. Nullpunktet er contain og
ikke 1:1, fordi SVG-en står på 100 % med `preserveAspectRatio="xMidYMid meet"` —
scale = 1 ER contain. På en vanlig telefon viser arket nå omtrent en kilometer på
tvers i stedet for to.

**Og så var det en ekte feil under, som forklarer «bunnjustert».** `panTil`
regnet skjermposisjonen uten letterboxingen: SVG-elementet fyller hele verten,
men det kvadratiske kartet tegnes sentrert inni det rektangelet, så kartets øvre
kant ligger et par hundre piksler ned i elementet. Punktet man «sentrerte» på
havnet dermed alltid en halv letterbox for lavt. Målt i Chromium på tre
skjermstørrelser: avviket var 91–578 px, og er nå 0.

**Kartet legger seg om deg når fixen lander**, ikke bare når du trykker. Det er
en ENGANGS-sentrering og ikke en følg-meg-modus: panorerer du bort, skal ikke
neste GPS-oppdatering rykke kartet tilbake under fingeren din.

To nye røyk-sjekker holder begge deler fast — at kartet dekker viewporten, og at
sentreringen treffer midten på piksel.

---

## 2026-08-29 — v6.5.1: Fritt lende låner turkartets loader, og får sin egen side i Om

Felttest av v6.5.0 ga to ting. Fremdrifts-chipen i Fritt lende var ren tekst med
en Avbryt-knapp ved siden av, mens turkartet har et animert «landmåler»-ikon —
og på en smal skjerm ble knappen klemt så «Avbryt» delte seg til «Av-bryt» over
to linjer. En knapp som ser ødelagt ut leses som at appen er det, og dette er
knappen man trykker for å komme seg ut av en bygging.

**Ikonet er trukket ut til `KartLaster.vue` og brukes nå begge steder.** Markupen
er flyttet ordrett, så turkartets chip ser nøyaktig lik ut som før — det var
kravet. En kopi ville drevet fra originalen, og de skal være samme ikon fordi de
betyr det samme. I Fritt lende står det i ALLE fasene, også «finner posisjonen
din», som var den eneste uten noe som beveget seg og dermed den som mest så ut
som om appen hadde hengt seg.

**`/om` har fått en tredje fane.** Fritt lende var udokumentert, og teksten
plasserer den der den hører hjemme: et supplement til turkartet og ikke en
erstatning — små, kvadratiske ark som lages på farta, på nærtur der du har
dekning og bare vil se et kart. Fanen forklarer de tre knappe-tilstandene og
hvorfor arket er ferskvare, siden det er den ene tingen ved modusen som ser ut
som en mangel og er et valg.

Fane-raden er `flex-wrap` fra nå: «Ruteplanlegger» er bredt nok til at tre faner
ikke får plass på én linje ved 150 % tekstskalering. Da er en rad som brytes
bedre enn etiketter som forkortes.

---

## 2026-08-29 — v6.5.0: Fritt lende — ett kart, én knapp

En ny, avkledd turkartmodus. Alt UI er borte unntatt hovedmenyknappen øverst,
linjalen nede til venstre og én knapp nede til høyre. Kartet er fast 2 × 2 km med
10 m ekvidistanse i ISOM-uttrykk, bygget der du står. Modusen velges fra
hovedmenyen og har ingen vei tilbake til det vanlige turkartet uten om den —
`router.replace` og ikke `push`, ellers ville tilbake-knappen vært en snarvei
rundt regelen.

**Egen view og ikke et flagg i MapView.** Bestillingen var at moduler og lyttere
ikke skal starte i det hele tatt. MapView kaller ~50 composables ubetinget på
toppnivå i en rekkefølge som er løsbærende (TDZ- og hoisting-reglene), så et
betinget kall er ikke lov — alternativet ville vært en `enabled`-ref tredd inn i
tjue composables, med regresjonsflate på alle brukere og en feilmodus Vue ikke
kaster på. Fritt lende kaller seks. Prisen er drift mellom de to visningene, og
den dempes av at den delte koden er ekte: fire nye rene moduler brukes av begge.

**Knappen har ett begrep — «hent meg hit» — og tre invarianter som gjør den
trygg uten en eneste bekreftelsesdialog.** Første tap etter en fersk last starter
bare GPS og bygger aldri, så det er alltid nøyaktig ett trykk mellom å åpne
modusen og å erstatte arket; det er svaret på at posisjonen din er et helt annet
sted i dag enn da arket ble bygget. Mens du står på arket er bygging utilgjengelig
for tap i det hele tatt — å gå av et 2 km-ark er hovedsløyfa her, ikke et unntak,
og en dialog i hovedsløyfa blir blindtrykket. Og det gamle arket slettes aldri før
det nye er ferdig bygget og tegnet, med en angre-slot ved siden av. Det er dette
siste som faktisk gjør et feiltrykk ufarlig, ikke gestespråket.

**Uttrykket er låst, og relieffet er av ved konstruksjon** — `useReliefRender`
kalles aldri, i stedet for å skrus av etterpå. Lagsettet er orientering-stilen
minus tett bebyggelse, parkering og holdeplass, definert som et fratrekk så et
nytt lag i katalogen kommer med av seg selv. Rotasjonen er låst til nord: kompasset
er borte i denne modusen, og et rotert kart uten kompass og uten noen kontroll som
nullstiller er en ekte navigasjonsfelle. Ekvidistansen står på linjalen, siden
punkt-skuffen den ellers bor i ikke finnes her — et kart med høydekurver uten
oppgitt ekvidistanse er ikke et topografisk kart.

**Arket lagres under ett fast id og overlever reload uten nett.** Modusen krever
dekning for å LAGE et kart, men ikke for å vise det den har; telefonen kan ha
drept appen mens du sto på fjellet. Arkene er skjult fra «Mine kart» via et filter
i `listMaps` og ikke hos kallerne, og gjenbruker bevisst ikke `isAuto`-flagget,
som ville gjort dem til kandidater for mosaikk-promotering. Boot-gjenopptaket
rører dem ikke: `lende-last-mode` får aldri verdien `fritt`.

**Nettet håndteres ærlig.** `navigator.onLine === false` er en pålitelig negativ
og en verdiløs positiv — en captive portal svarer 200 med HTML — så det finnes
ingen probe. Byggingen er sin egen probe, og et tap under bygging avbryter den.
Etter at arket er bygget sies det ingenting: tapt dekning endrer ikke ett piksel
av det du ser på, og et falskt alarmerende banner på et fjell er verre enn ingen.

**Fire sømmer ble trukket ut først, uten atferdsendring:** `lib/maalestokk.js`,
`lib/strekSkala.js`, `lib/brukerPrikk.js` og `lib/kartVert.js`, pluss
`useNettStatus` som avløser tre kopier av `navigator.onLine` med motsatt fortegn.
`buildMapFromCenter` tar nå en valgfri `id` og `demResolutionM`, begge med dagens
default. DEM-en tvinges til 10 m: regelen ser bare på ekvidistansen og ikke på
arkets størrelse, så et lite ark fikk unødig grov DEM og kotene trappet seg i
bratt terreng.

**`royktest.yml` trigget bare på `src/views/MapView.vue` og ikke på `src/views/**`.**
Det var en reell luke — samme klasse som `src/lib/**` var fram til v6.0.0 — og en
PR som bare rørte den nye viewen ville ikke kjørt røyktesten i det hele tatt. Nå
dekkes også Gravel, Home og Picker, som var udekket. Modusen har elleve egne
sjekker i `royk:ruter`, blant dem at et lagret ark kommer opp uten et eneste
eksternt nettverkskall, og at det står nøyaktig to knapper på skjermen — skrevet
som et krav om antall og ikke som «finnes ikke X», så den også fanger en femte
knapp noen legger til i god tro.

---

## 2026-08-29 — v6.4.0: Natta åpner mot nord, og de løse stjernene svarer for seg

Eieren sendte et skjermbilde fra nattmodus: en nesten tom himmel med Kassiopeia
oppe i hjørnet og seks–sju løse prikker under, uten en strek mellom seg. To
spørsmål fulgte med, og begge var gode.

**Det første var orienteringen.** Man går nesten alltid inn i natta fra dagmodus,
etter å ha panorert rundt i terrenget — og da lå blikket der turen tilfeldigvis
endte. Inngangen til stjernemodus stiller nå kameraet tilbake til oversikten
først, akkurat som «Oversikt»-knappen nede til venstre, og løfter så blikket opp
i himmelen derfra. Hver kveld starter dermed likt: midt over kartet, med nesa mot
NORD. Resetten er UMIDDELBAR og løftet er det som animeres — de to kan ikke begge
være flyturer, for `seMot` avbryter en pågående pose og ville dessuten lest av
asimuten kameraet sto i FØR den. Røyktesten leser himmelkompassets aria-label
rett etter inngangen og krever «nord»; enhetstestene kan bare se at asimuten ikke
endres, ikke hvilken asimut riggen faktisk sto i.

**Det andre var prikkene: er det en feil?** Nei — det er to ting som møtes.
Katalogen tar ALT som er lysere enn magnitude 2,6, mens figurene er håndplukket
én for én, så Sirius, Aldebaran, Altair, Antares og femti andre har aldri hatt en
strek å høre til. Svaret er delt i to. **Andromeda og Pegasus er tegnet inn** —
det var nettopp dem eieren så, kjeden Almach–Mirach–Alpheratz og den store
firkanten under, og de er noe av det mest gjenkjennelige på høsthimmelen.
Alpheratz står i begge figurene, som på ekte himmel. **Og de 57 stjernene som
fortsatt står alene er blitt valgbare**: de er med i himmelsøket, kan trykkes på i
himmelen, fremheves som en formasjon gjør, og har et infokort som sier hva de
heter, hvilket stjernebilde de hører til — og hvorfor de står uten streker. Der
det er verdt å vite noe, står det: Sirius' hvite dverg, Aldebaran som ikke er en
del av Hyadene, Pegasus-firkanten som målestokk for hvor mørk himmelen er.

Kjedene til de to nye figurene er målt mot d3-celestials standardfigurer, som de
tretten andre, og fasiten er bakt på nytt. Betegnelsene skrives ut som «α Tauri»
og ikke «Alp Tau», og et søk på «Tyren» finner nå Aldebaran selv om vi ikke
tegner Tyren.

---

## 2026-08-29 — v6.3.12: Værraden, tipset, tekststørrelsen og nålene som var vanskelige å treffe

Fem ting fra morgenens felttest. **Værraden** målte aldri hvor mange timer som
passer: raden står bak `v-else-if="timer.length"`, og ved montering er varselet
ikke hentet — da rendres «Henter værvarsel …», som ikke bærer ref-en, så
målingen returnerte og ResizeObserveren ble aldri koblet på. Antallet sto på
startverdien for alltid; med vanlig rot-font passet den tilfeldigvis, men på smal
skjerm eller med stor systemtekst fløt raden ut og `overflow-hidden` klippet bort
X-en. Målt i Chromium: 48 px for mye på 360 px bredde, 200 px med 150 % tekst.
Nå måles det når raden finnes, mot forelderens innholdsbredde, med en ettersjekk
mot den ekte layouten — og MET-attribusjonen og X-en ligger i samme celle.

**Tipset i infopanelet** kan ikke lenger lukkes, bare legges sammen, og valget
huskes: Info-snarveien er den eneste veien dit, så «borte for alltid» var en
avgjørelse man ikke kunne angre. **Hjelpeboksen og POI-filteret i 3D** følger nå
tekstvalget fra hovedmenyen (100/125/150) — de to flatene man faktisk LESER i
dagmodus. Der lærte vi en ny felle, og den er målt: `vw` inne i et `zoom`-lag
skaleres ikke ned, så en boks med `max-width: 78vw` dekker 117 % av skjermen ved
150 %.

**Kusken sto med «Ligger rett nord for Orion».** Det er astronomisk riktig —
deklinasjon +39° mot Orions 0°, samme rektascensjon — men himmelkompasset i 3D
viser N på HORISONTEN, så de to leses som en selvmotsigelse. Retningene i
`finnDen` beskriver nå det man SER: Kusken står rett over Orion, Tvillingene opp
til venstre for ham. Samtidig er en gammel feil rettet: Persevs' tekst pekte på
«Kjøresvennen», navnet som ble forkastet i v6.3.7, altså på et stjernebilde som
ikke finnes i lista. Begge er dekket av tester nå.

**CI hadde to gratis kutt, og én gate som ikke kunne bestås.** `navnediff` leste
bare `--ok` fra kommandolinja, mens CI kjører den uten argumenter — en villet
sletting var altså grønn lokalt og ALLTID rød i CI. Kvitteringen leses nå også
fra en `Navnediff-ok:`-trailer i en commit på grenen, som hører til endringen og
forsvinner når den merges. I tillegg avbryter begge workflowene nå en kjøring når
det pushes på nytt til samme gren (tre pushes ga tre parallelle røyktester, og de
to første målte kode som alt var erstattet), og Chromium caches på den pinnede
Playwright-versjonen — til sammen rundt et minutt og to bortkastede kjøringer per
runde.

**Knappenålene** var vrient å treffe, fordi trykket krevde et geometrisk treff på
en liten kule eller en tynn stamme. Bommer strålen, spør vi nå i skjermrom etter
nærmeste nålehode innen 34 px — samme grep som stjernebildene fikk i v6.3.11. Og
X-en på nålekortet angrer hele trykket: den gule ringen tas bort og kameraet flyr
tilbake dit det sto, i stedet for å etterlate en ring på en nål ingenting lenger
forteller om.

---

## 2026-08-28 — v6.3.11: Dragens siste strek, en trefflate på figuren, og alltid sammenlagt kort

Tre ting fra samme felttest. Halens siste strek manglet fordi et
`LineSegmentsGeometry` legger start og ende i samme buffer med 24-byte stride:
den siste instansens `instanceEnd` slutter nøyaktig på bufferets siste byte, og
en driver som regner plassbehovet som `offset + stride·n` finner tolv byte for
lite og dropper instansen. Ett segment slack løser det — og modellen forklarer
også de tre gamle målingene som `_maxInstanceCount` alene ikke dekket. Feilen er
usynlig i CI, for SwiftShader tegner alle tretten. Dernest var det vrient å
trykke på et stjernebilde, og grunnen var ikke størrelsen: trykket ble målt mot
formasjonens SENTER, som for en figur på 40° ligger i tom himmel. Nå måles det mot
stjernene og strekene, så du treffer figuren der den er — uten å gjøre noe
større eller legge ringer på himmelen. Til sist gir ethvert valg nå den
sammenlagte pilla, også et trykk i himmelen; det avløser tre regler som alle
prøvde å gjette om man ville lese eller se.

---

## 2026-08-28 — v6.3.10: Et valg fra søkelista minimerer infopanelet

Å plukke et navn fra nedtrekkslista er NAVIGASJON — man har alt bestemt seg for
hva man vil se — så kortet skal ikke legge seg over halve himmelen på veien dit.
Søkelista og nabo-snarveiene deler nå én funksjon (`velgOgSe`) som alltid
minimerer, mens trykk i himmelen beholder den motsatte regelen: første trykk
åpner, fordi der har man pekt på noe og spurt hva det er. Det gjør skillet
skarpere enn det var: tidligere delte lista trykkets regel, så det første valget
fra nedtrekkslista åpnet kortet i full høyde selv om man bare skulle se dit.
Røyk-sjekken måler den nye retningen — et listevalg skal gi pille, og lesestoffet
skal komme først når man utvider.

---

## 2026-08-28 — v6.3.9: Fremhevingen ble klippet, og sju figurer hadde streker vi hadde funnet opp

Eieren meldte at streker manglet når et stjernebilde var markert, og at det ikke
var til å vurdere uten hjelp — så begge halvdelene ble MÅLT i stedet for gjettet.
Den første er en ren feil: fremhevings-geometrien ble reallokert ved hvert valg,
og three låser `_maxInstanceCount` til bufferets lengde FØRSTE gang geometrien
bindes og fjerner det aldri. Tegnetallet er `min(instanceCount, _maxInstanceCount)`,
så taket ble satt av det første valget i økta — målt i Chromium: valgte man
Kassiopeia (4 streker) først, fikk Dragen (10) bare de fire første. Nå er det ETT
buffer på den største formasjonens størrelse, og `instanceCount` styrer hvor mange
som submitteres — samme regel som knappenålene. Den andre halvdelen er
kartografi: kjedene er sammenliknet mot d3-celestials standardfigurer, og elleve
streker i sju stjernebilder fantes ikke i noen standardframstilling — snarveier
som hoppet over mellomliggende stjerner, som Algol rett på δ Per og Dragens hode
som trekant der infoteksten vår alt sa «firkant». Karlsvogna hadde dessuten
bollen ÅPEN. Fasiten er bakt inn som `stjernefigurFasit.js`, og testen er
ensrettet: vi kan utelate en strek, men aldri tegne en som ikke finnes. Katalogen
vokser fra 147 til 166 stjerner og fra 79 til 101 streker. Til sist er X-en i
værraden 48 px bred i stedet for 36 — den var under trykkmålets minimum.

---

## 2026-08-28 — v6.3.8: En X i værraden tar bort været — og raden slutter å rulle

Værraden i dagmodus har fått en liten X til høyre. Et trykk fjerner både raden og værhimmelen — regn, torden, tåke og skyene. Den erstatter det tredje steget sol/måne-knappen hadde fram til v6.1.0, og hører bedre her: knappen svarer på «dag eller natt», mens dette er «vis meg været eller ikke». To spørsmål på én bryter var nettopp det som gjorde tri-staten uklar.

Tilstanden lagres bevisst ikke. Dag og natt avgjøres av klokka, så neste gang 3D åpnes er været med igjen. Vil man ha det tilbake i samme økt, går man innom natt og tilbake — og det er den ene veien, dokumentert i koden.

Og samtidig: **værraden ruller ikke lenger.** Den var en rulleflate med åtte faste timer, og på en 430 px-telefon fikk seks plass — to timer lå gjemt bak en gest ingenting antydet. Eieren oppdaget rullingen først da X-en ble omtalt, og det er den avgjørende observasjonen: en skjult gest er ikke en affordanse. Raden fyller nå bredden og viser bare timene som faktisk passer, målt i piksler fra DOM-en og ikke regnet fra rem — kolonnene er rem-baserte, og en bruker med 150 % tekstskalering har bredere kolonner, så et hardkodet tall ville brakt rullingen tilbake for nettopp den brukeren. Antallet varierer med skjermen, og det er riktig bytte: en turgåer trenger de nærmeste timene, ikke et fast tall.

X-en ligger derfor ikke lenger utenfor en rulleflate, men som en fast kolonne til høyre. Røyk-sjekken måler begge retninger — at trykket faktisk fjerner raden, og at en runde om natta gir den tilbake. Uten den andre halvparten kunne X-en vært en enveisbillett ut av været for hele økta og sjekken likevel stått grønn.

---

## 2026-08-28 — v6.3.7: Et bytte av stjernebilde beholder kortet sammenlagt

Har man lagt infokortet sammen, er man i «se på himmelen»-modus — og da skal et nytt stjernebilde flytte kameraet uten å skyve lesestoffet tilbake i ansiktet. Fram til nå åpnet hvert valg kortet på nytt, så man måtte legge det sammen igjen for hvert hopp.

Regelen er «behold», ikke «lås»: første valg åpner fortsatt kortet, for der har man nettopp spurt hva noe er, og et sammenlagt kort ville skjult svaret. Etter et bytte kan kortet åpnes som før. Nabo-hoppet minimerer fortsatt av seg selv, som er den motsatte handlingen — man hopper for å se.

Den bor i én funksjon fordi TO steder leser den: valget fra søkelista og trykket i himmelen. Handleren for trykk setter tilstanden direkte og går ikke gjennom `velgHimmel`, så to kopier ville kommet i utakt — og da oppfører de to veiene til samme valg seg ulikt. Det var nøyaktig feilen som ble rettet i v6.1.1, bare speilvendt.

Røyk-sjekken dekker begge halvdeler: at et bytte med sammenlagt kort holder det sammenlagt og at navnet følger med, og at kortet fortsatt lar seg åpne etterpå. Rekkefølgen i sjekken måtte flyttes — den nye delen bytter bort fra naboen, så nabo-hoppets egen kontroll må komme først.

---

## 2026-08-28 — v6.3.6: Wikipedia-lenker til stjernebildene, norske navn og fire døde SNL-adresser

Alle tretten stjernebilder har fått en Wikipedia-pille i infokortet, med samme form legemene har. Teksten står fortsatt i appen fordi bruksområdet er en kveld uten dekning; lenka er veien videre for den som vil lese mer hjemme igjen. Stjernebildene får bare Wikipedia — SNL har ikke en artikkel per stjernebilde, og en pille dit ville vært et løfte vi ikke kan holde.

Fire navn er blitt norske. Cassiopeia og Cepheus sto med latinsk navn i et bokmåls-UI der `latin`-feltet alt bærer latinen — norsk Wikipedia skriver dem Kassiopeia og Kefeus. Kjøresvennen heter Kusken, og Perseus heter Persevs. Navnet er kilden og id-en en slug av det, så endringen er gjort tre steder i takt: i `bygg-stjerner.mjs` som neste bake reproduserer den fra, i den genererte `stjerner.js`, og i nøklene i `stjernebildeInfo.js`. Ingen koordinat er rørt, og testen som binder id til infotekst holder de tre sammen.

Og fire SNL-adresser var gale. Jupiter pekte på `snl.no/Jupiter_-_planet`, som er mønsteret de andre planetene bruker — men Jupiter bor på `snl.no/Jupiter`. Da eieren fant den, ble det bygget en probe framfor en hypotese, og den fant tre til: Merkur, Venus og Saturn omdirigerte alle til det korte navnet. Mars gjør det **ikke** — den bor faktisk på `Mars_-_planet`, så mønsteret er ikke ensartet, og det er nettopp derfor gjettingen feilet. Begrunnelsen står nå i fila.

`npm run probe:lenker` slår opp hver eksterne lenke i himmelen og rapporterer status. Den kjører i CI (`probe-himmellenker.yml`) fordi snl.no og no.wikipedia.org er sperret fra utviklingsmiljøene — en lenke kan ikke prøves der den skrives. En omdirigering teller som avvik, og det er poenget: Wikipedia sender et feilstavet artikkelnavn videre med 200, så en gal lenke «virker». Målingen ga 21 av 24 på første forsøk, og verifiserte samtidig de to adressene jeg ellers ville gjettet på.

---

## 2026-08-28 — v6.3.5: Krysshåret der det gjør nytte, og kortet lukkes ikke av en exit

To feltfunn i infokortet i nattmodus, og de henger sammen.

«Sett i fokus» sto i headeren i begge tilstander, og i det ÅPNE kortet gjorde den ingenting man trengte: både et valg fra søkelista og et trykk i himmelen retter blikket dit av seg selv. Men sammenlagt er saken en annen — da er legemet tilbake i normal størrelse og man kan panorere fritt, og krysshåret er veien tilbake til det man så på. Knappen står derfor nå BARE i den minimerte pilla. Røyk-sjekken måler begge sider: borte i åpent kort, til stede i pilla.

Og et trykk ut av nærbildet lukket hele infokortet. Det var `handleTap` som kalte `velgHimmel(null)` mens globen sto åpen — som nullstiller alt — så kortet forsvant i det man la kula tilbake på himmelen. Man er fortsatt på Saturn; bare nærbildet er forlatt. Nå lukkes globen alene, og kortet LEGGES SAMMEN, med navnet stående og krysshåret klart. Hendelsen er egen (`globe-avsluttet`) og ikke `globe {apen:false}`, med vilje: den siste fyres også når man velger et legeme uten globe — Merkur eller Venus — og der har man nettopp spurt hva noe er, så kortet skal stå åpent. To grunner til at globen lukkes er ikke samme grunn til at kortet skal legges sammen.

---

## 2026-08-28 — v6.3.4: Terrenget skjærer ikke gjennom globen

Mars sto 3° over horisonten, og da havnet kula delvis under terrengnivå: kartflisa skar rett gjennom planeten, med Marinerdalene tegnet nede under en grønn skråning. Globen henger 4 km foran kameraet i legemets virkelige himmelretning, og det er invarianten som gjør 3D til å stole på — så plasseringen skal ikke røres.

To nærliggende utveier ble forkastet. Å løfte globen ville løyet om hvor legemet står. Og `depthTest = false` på materialene ville lagt Saturns ringer foran planeten også der de går bak den.

Løsningen er standardmønsteret for et «alltid øverst»-objekt: hovedscenen tegnes først, dybdebufferet tømmes, og globen tegnes i en andre pass i sitt eget render-lag. Da er dybden fortsatt korrekt inne i globen — ringene ligger riktig — men ingenting i landskapet kan skjære den. Globen er en objekt-inspektør, og en inspektør hører øverst.

Regelen bor i globen selv og ikke på kallstedet, fordi den har to stille feller. Lysene må også bestå lagtesten: et DirectionalLight som ikke gjør det bidrar ikke i passen, og kula blir kullsvart uten en feilmelding. Og laget arves ikke av barna, så `group.layers.set` alene etterlater alt innholdet på lag 0. `settRenderLag` traverserer derfor hele gruppa, og fire nye tester dekker begge fellene pluss Saturns ringer. `autoClear` må av rundt den andre passen — med den på ville `render` tømt fargebufferet og vasket bort landskapet vi nettopp tegnet.

---

## 2026-08-28 — v6.3.3: Bruksanvisningen ut av infokortet

Infokortet for månen, Mars, Jupiter og Saturn åpnet med en instruksjon — «dra for å snurre Mars, og trykk én gang for å legge den tilbake på himmelen» — og i lukket tilstand med en tilsvarende «trykk på mars for å se planeten som en kule du kan snurre». Begge er borte etter felttest.

Grunnen er at gesten ikke trenger ord. Trykk-ringen fra v6.3.2 sier at legemet kan åpnes, globe-merket i søkelista sier hvem som kan det, og at man drar i en kule for å snurre den er det man prøver først uansett. En instruksjon som forklarer det åpenbare stjeler linjer fra det man faktisk kom for å lese — og i et kort som nå bærer fakta, månetall og utforskningshistorie er linjer en knapp ressurs. `omtale` står igjen: det ene faktumet om legemet som er verdt å ta med seg.

To ting fulgte av det, og begge er ryddet i samme slengen. `globeAapen`-propen på kortet ble død — den fantes bare for å velge mellom de to bruksanvisningene — og en prop ingen leser er nettopp den stille gjelden navnediff finnes for. Og i røyktesten sto «Månegloben» som et alternativ i regexen som avgjør om kortet er utvidet; ordet finnes bare i kodekommentarer og har aldri stått i UI-et, så det kunne ikke matche noe. Et alternativ som aldri kan treffe skjuler at de andre ikke traff heller.

Testen håndhever nå at `bruk` IKKE finnes i `GLOBE_TEKST`. En tekst er lett å legge tilbake i god tro.

---

## 2026-08-28 — v6.3.2: Trykkbare planeter, rullbart infokort og et blikk man kan løfte med mus

Tre feltfunn fra v6.3.1, og de henger sammen i at 3D-visningen var laget for en finger på en telefon.

Infokortet vokste rett ut av skjermen. Med fakta og utforskningshistorie inne ble kortet høyere enn viewporten, og siden det var én kolonne uten tak forsvant navnet og de tre knappene oppover mens teksten lå igjen midt over terrenget — uten noen måte å lukke kortet på. Headeren står nå fast med navn, retning og ikoner alltid synlige, og bare lesestoffet ruller, med et tak på 58 % av skjermhøyden. `overscroll-contain` og `touch-pan-y` hindrer at et drag som treffer enden av lista forplanter seg til lerretet og dreier kameraet under fingeren.

Trykk-ringen rundt månen, Mars, Jupiter og Saturn var sub-piksel tynn, og det er hele grunnen til at planetene «ikke vistes». Ringen var `RING_FAKTOR` × legemets VINKELSTØRRELSE: for månen på 1,6° ga det et brukbart omriss, men for en planet på 0,45° ble ringen 17 piksler i diameter med en strek under én piksel bred. Den var der; den var bare usynlig. Nå er den fast i CSS-PIKSLER og lik for alle fire — 46 px, som er nøyaktig samme terskel `plukkHimmel` bruker, så det man ser er det man kan treffe — og den pulserer som en radar-ping: et svakt fast omriss man alltid kan sikte på, pluss to ripples som utvider seg utover og dør ut, et halvt omløp i utakt. På en natthimmel er bevegelse det eneste øyet finner av seg selv. Legemet inni beholder sin ekte vinkelstørrelse, med et gulv på fem piksler så det ikke forsvinner helt på en liten skjerm; det var uttrykkelig bestillingen at planeten ikke skal blåses uproporsjonalt opp. Ringene regnes om ved hver resize, siden de er i piksler og ikke i grader.

Søkelista har fått et globe-merke: en liten trådklode på radene for de fire legemene som kan åpnes som kule. Uten det er det ingenting i lista som skiller Mars fra Venus, og man må trykke seg gjennom for å finne ut hvem som gjør mer enn å lyse. Merket er en trådklode og ikke en emoji fordi 🪐 alt er type-ikonet for planetene til venstre i raden — en emoji her ville sagt «planet» to ganger og ingenting om at den kan åpnes. Det står bak samme port som trykk-ringen (`harGlobe`), og finnes som tekst for skjermlesere.

Og på desktop kunne man ikke løfte blikket i det hele tatt. Himmelvippen drives av et drag, men venstre museknapp er satt om til panorering, så bare høyre knapp roterer — og ingenting på skjermen sier det. Stjernekikkeren var dermed utilgjengelig på en stor skjerm uten berøring. En skyveknapp på høyre kant setter nå blikkets høyde direkte, i både dag og natt, og den vises bare ved fin peker med hover. Området leses av riggen (`blikkHoydeGrenser`) framfor å skrives av, så håndtaket ikke har dødt slark i endene, og den setter vippen rett i stedet for å starte en 0,9-sekunders animasjon per piksel fingeren flytter seg. Himmelvippen har fortsatt én eier: `freeRig`.

---

## 2026-08-28 — v6.3.1: Utvikler-bryteren løfter alle fire globe-legemene

«Tvungen måne i 3D» løftet bare månen, og det var en luke fra det øyeblikket Mars, Jupiter og Saturn fikk globe i v6.2.0: de tre er under horisonten store deler av året, så globene deres kunne bare prøves når himmelen tilfeldigvis stilte seg riktig. Bryteren heter nå «Tvungne himmellegemer i 3D» og løfter alle fire som HAR en globe. Merkur og Venus følger de ekte reglene — et omriss som lover en globe som ikke finnes er verre enn ingen ring, og av samme grunn er et legeme som dyttes opp på himmelen uten at man kan gjøre noe med det en ren løgn om hva som står der. Porten er `harGlobe`, ETT sted.

Tvangen bor i én kilde per legemetype: månen i `astronomi.himmelFor`, planetene i `planeter.synligePlaneter`. Det er samme regel som mosaikken — to steder som svarer på «hva ser jeg nå?» må svare likt — og her betyr et brudd at søkefeltet tilbyr en planet trykk ikke finner. For planetene må BEGGE gatene vike, både høyden og elongasjonen: en Jupiter i konjunksjon er like utestengt av nærheten til sola som av høyden, og en bryter som virker halve tida er verre enn ingen bryter. De fire står i en stige — Mars 30°, månen 35°, Jupiter 40°, Saturn 45° — så to legemer med nesten samme azimut ikke lander oppå hverandre og blir umulige å skille med en finger. Alt annet er fortsatt ekte: azimut, fase, lysside, avstand og lysstyrke, og et legeme som alt står høyere enn sin verdi røres ikke.

Flagget heter `tvingHimmel` gjennom hele kjeden, og localStorage-nøkkelen er `lende-3d-himmel-tvang`. Nøkkelen er byttet framfor migrert fordi bryteren er utvikler-bare, og et navn som lyver om hva flagget gjør er verre enn å slå den på én gang til — så den må slås på igjen etter denne oppdateringen.

---

## 2026-08-28 — v6.3.0: Astronomiske fakta, utforskningshistorie og tre overflatekart som faktisk kommer

Infokortet i 3D gir nå astronomiske fakta for månen og alle fem synlige planeter: antall måner og navn på de største, avstander, døgn- og årslengder — og en kort liste over menneskets utforskning, fra Galileis fire Jupiter-måner i 1610 til roverne som står på Mars nå (Sojourner, Spirit, Opportunity, Curiosity, Perseverance og Zhurong, med Ingenuity som fløy 72 ganger). Sammenlagt vises de fire nyeste milepælene; «alle N» gir hele historien. Nederst går lenker til Store norske leksikon og Wikipedia. Alt er bakt inn i appen og virker uten dekning — lenkene er for når man er hjemme igjen, og det er hele grunnen til at faktaene ikke ER lenkene.

Overflatekartene for Mars, Jupiter og Saturn kommer nå på plass. I v6.2.0 ble URL-ene til dem gjettet, fordi NASA og USGS er sperret fra utviklingsmiljøene, og alle tre var feil — oppdaget først i deploy-loggen etter merge, der bake-steget brukte to sekunder og ikke skrev en fil. Denne runden ble det bygget en måling i stedet for en ny hypotese: en probe-workflow som spør Wikimedia Commons' API om kandidater, løser opp thumb-URL-en, leser lisensen og laster ned bildet for å se hva det faktisk veier. Fire runder med målte funn — Wikimedia krever en identifiserende User-Agent, fritekstsøk ga PDF-er fra 1834, femti forespørsler i slengen gir 429, og kategoriene må plukkes i rundgang eller så spises taket alfabetisk — endte med tre verifiserte kilder: Cassinis sylindriske Jupiter-kart (offentlig eiendom, 154 kB) og Solar System Scopes Mars- og Saturn-teksturer (CC BY 4.0, 191 og 60 kB). En Commons-kilde oppgis nå som en TITTEL og slås opp ved hver bake, så URL-en ikke kan råtne uten at noe sier fra. Attribusjonen står på /om, som CC BY krever.

Og sol-ikonet i 3D har mistet skya si. Det er dag-stillingen på modus-knappen, og en sol med sky der betydde ingenting — været vises alltid i dagmodus nå.

---

## 2026-08-28 — v6.2.0: Glober for Mars, Jupiter og Saturn

Månen har kunnet åpnes som en roterbar kule siden v6.0.0. Nå kan Mars, Jupiter og
Saturn det samme — og de fire har fått et **tynt omriss rundt seg på himmelen**,
slik at det er til å se at de kan trykkes på.

**Én modul med en tabell, ikke fire kuler.** Da de tre planetene skulle ha det
månen hadde, var spørsmålet prosjektets egen regel tvinger fram: er den nye
varianten egentlig en opsjon på originalen? Den er det. `himmellegemer.js` bærer
farge, tekstur, aksehelling, stedsnavn og eventuelle ringer; `himmelGlobe.js`
bygger kula. Fire filer med hver sin nesten like sfære er nøyaktig den gjelden som
lot to 3D-scener leve side om side i månedsvis.

**Hva du finner på dem:** Olympus Mons, Marinerdalene, Hellasbassenget og
polkalottene på Mars. Den store røde flekken og beltene på Jupiter. Sekskanten
ved nordpolen på Saturn — som har ringene sine, med Cassini-delingen der den skal
være. En Saturn uten ringer er ikke Saturn, den er en blek Jupiter.
Aksehellingen er ekte for alle fire, fordi den er synlig: Mars står 25° skjevt og
Saturn 27°, og en kule som står rett opp ser feil ut for den som har sett et bilde.

**Overflatekartene hentes fra NASA og USGS**, i CI, som månens. To ting om det:
teksturene kan ikke verifiseres fra utviklingsmiljøet (begge hostene er sperret),
så bake-steget skriver nå «N av 4 kart på plass» — les den linja. Og fordi «uten
fotografi» er den normale tilstanden lokalt, tegnes gassplanetenes bånd på
klienten: Jupiter er Jupiter selv om bildet aldri kommer.

**Merkur og Venus får verken globe eller ring.** Merkur er en grå kule på en
telefonskjerm, og Venus er et ugjennomtrengelig skydekke — en globe av dem ville
vært en påstand om at det er noe å se. Og et omriss som lover en globe som ikke
finnes, er verre enn ingen ring.

Til sist: setningen om at ingen på jorda har sett månens bakside med egne øyne er
fjernet fra infokortet, etter ønske.

---

## 2026-08-28 — v6.1.1: Kompasset dreier, og infokortet kommer åpent

Tre ting fra felttesten av v6.1.0.

**Infokortet kom sammenlagt når det skulle vært åpent.** Trykket man på månen —
eller på et hvilket som helst himmellegeme i himmelen — arvet kortet minimeringen
fra forrige nabo-hopp. Årsaken er verdt å kjenne: trykk i himmelen går gjennom
motorens `himmel-valgt`-hendelse, som setter det valgte direkte og altså hopper
over den funksjonen som nullstiller minimeringen. Nå nullstiller den også.

**Infokortet har tre ikoner i samme rekkefølge i begge tilstander:** fokus,
minimer/utvid, lukk. Karet manglet i den minimerte pilla, og knappene skal ligge
på samme sted enten kortet er sammenlagt eller åpent — ellers må man lete etter
dem på nytt hver gang. Karet peker ned når kortet er minimert og opp når det er
åpent.

**Og himmelkompasset er snudd — det var feil vei.** Første utgave hadde to
ringer som sto stille, med N alltid på samme sted på skjermen, og en rød prikk
som vandret rundt for å si hvor man så. Begrunnelsen var at bokstaver som står
stille er lettere å lese i mørket. Eieren prøvde den og forsto den ikke, og det er
den avgjørende observasjonen: en gizmo man må tolke er ingen gizmo.

Nå følger den konvensjonen alle kjenner. Den røde markøren står fast øverst og
betyr «hit ser du», og skiva med N, Ø, S og V dreier under den — som på ethvert
kompass og i ethvert kartprogram. **Og den er en knapp:** trykk, og kameraet
vender mot nord i den høyden du står i. Står du og ser på stjerner 50° oppe, skal
et trykk snu deg om, ikke også dra blikket ned i bakken.

Den loddrette ringen er borte. Den viste blikkets høyde, men var også det som
gjorde bildet til en armillarsfære man måtte studere. Høyden står i infokortet og
er dessuten åpenbar av hva man ser. Én ring man forstår slår to man ikke forstår.

---

## 2026-08-28 — v6.1.0: Nattmodus er stjernekikkeren

v6.0.0 ga 3D-visningen en stjernekikker med en egen maksimer-knapp foran den.
Felttesten viste at knappen var i veien for sin egen hensikt: den som slår på
natt gjør det for å se stjerner, og da er hver hvite flate på skjermen en feil —
inkludert knappen man må finne for å bli kvitt dem. **Natt går derfor rett inn i
det bildet.** Ett trykk løfter blikket opp i himmelen av seg selv (ease-out over
halvannet sekund, samme bevegelse man ellers gjør med fingeren), tar bort kurver,
stier og knappenåler, og fjerner hele overlegget. Igjen står sol/måne-knappen,
X-en, og mellom dem søkefeltet. Ett drag nedover tar deg tilbake til landskapet,
og det står ingen forklaring på skjermen — bevegelsen er den man nettopp så bli
kjørt. Lag-valgene dine huskes og gis tilbake når du går ut av natta.

**Modusvelgeren har to stillinger, ikke fire.** Dag uten vær og natt med vær er
begge borte. Været vises nå ALLTID om dagen: varselet er ett oppslag med en
halvtimes cache, og en skyfri dagshimmel er ikke mer nøytral enn en riktig — bare
mindre sann. Natt med vær skjulte stjernene som er hele grunnen til å slå på
natt. Knappen har også flyttet helt til venstre, foran nålene: den skifter hele
bildet, og i nattmodus er den den eneste som blir igjen på venstresida.

**3D åpner i den himmelen som faktisk er ute.** Fram til nå fulgte dag/natt
kart-temaet — altså om KARTET sto i mørk drakt, som er et helt annet spørsmål:
man kan godt lese et mørkt kart midt på dagen. Nå regnes solas høyde for arkets
senterpunkt og sammenliknes med den offisielle grensa −0°50′ (øvre rand ved
horisonten pluss refraksjon — samme definisjon MET og Yr regner tidene sine fra).
METs Sunrise-API ble vurdert og forkastet: hele bruksområdet er en kveld ute uten
dekning, og vi trenger ikke tidene, vi trenger solas høyde NÅ — som er det tidene
er regnet ut FRA, og den har vi lokalt. Merk at grensa er solnedgang og ikke
skumring: rett etter solnedgang er himmelen fortsatt lys.

**Et himmelkompass nede til høyre.** Uten kartet i bildet mister man
himmelretningene helt; man kan stå og se på Karlsvogna uten å vite at man ser
nordover. Kompasset er to ringer i omriss — jordas plan med øst–vest-aksen, og en
loddrett ring med N og S — pluss en rød prikk som viser hvor du ser. Ringene står
stille og prikken flytter seg, så det er noe man leser framfor noe man må tolke.
Ren matte og SVG, ikke en andre 3D-scene: det er et HUD på sytti piksler, og et
andre kamera-regime er den gjelden prosjektet advarer sterkest mot. Rødt er ikke
pynt — rødt lys ødelegger mørkeadaptasjonen minst.

**Infokortet kan legges sammen**, fordi teksten dekker nettopp den delen av
himmelen man ble bedt om å se på. Minimert står navnet og retningen igjen som én
linje. Et hopp til en nabo legger kortet sammen av seg selv — man hopper for å
SE, ikke for å lese videre — og «Sett i fokus» retter blikket tilbake til det som
er fremhevet når man har sett seg bort.

Teksten i nattmodus følger hovedmenyens 100/125/150-valg. Resten av
3D-overlegget følger systemets tekstskalering, men nattmodus' søkefelt og
infokort er det eneste man faktisk LESER i 3D, og den som har satt større tekst
har gjort det fordi hun trenger den.

Til sist en utvikler-bryter i Utvikler-fanen: **Tvungen måne i 3D.** Månen står
under horisonten store deler av døgnet, og da kan verken månegloben eller
trykk-plukkingen av den prøves — man må vente på at himmelen stiller seg riktig.
Med bryteren på løftes månen til 35°, og alt annet ved den er fortsatt ekte: fase,
lysside og retning. Den bor i `himmelFor`, som er den ene kilden både skiva på
himmelen og lista i søkefeltet bygges av — ellers ville søket tilbudt en måne
trykk ikke finner.

---

## 2026-08-28 — v6.1.0: Nattmodus er stjernekikkeren

v6.0.0 ga 3D-visningen en stjernekikker med en egen maksimer-knapp foran den.
Felttesten viste at knappen var i veien for sin egen hensikt: den som slår på
natt gjør det for å se stjerner, og da er hver hvite flate på skjermen en feil —
inkludert knappen man må finne for å bli kvitt dem. **Natt går derfor rett inn i
det bildet.** Ett trykk løfter blikket opp i himmelen av seg selv (ease-out over
halvannet sekund, samme bevegelse man ellers gjør med fingeren), tar bort kurver,
stier og knappenåler, og fjerner hele overlegget. Igjen står sol/måne-knappen,
X-en, og mellom dem søkefeltet. Ett drag nedover tar deg tilbake til landskapet,
og det står ingen forklaring på skjermen — bevegelsen er den man nettopp så bli
kjørt. Lag-valgene dine huskes og gis tilbake når du går ut av natta.

**Modusvelgeren har to stillinger, ikke fire.** Dag uten vær og natt med vær er
begge borte. Været vises nå ALLTID om dagen: varselet er ett oppslag med en
halvtimes cache, og en skyfri dagshimmel er ikke mer nøytral enn en riktig — bare
mindre sann. Natt med vær skjulte stjernene som er hele grunnen til å slå på
natt. Knappen har også flyttet helt til venstre, foran nålene: den skifter hele
bildet, og i nattmodus er den den eneste som blir igjen på venstresida.

**3D åpner i den himmelen som faktisk er ute.** Fram til nå fulgte dag/natt
kart-temaet — altså om KARTET sto i mørk drakt, som er et helt annet spørsmål:
man kan godt lese et mørkt kart midt på dagen. Nå regnes solas høyde for arkets
senterpunkt og sammenliknes med den offisielle grensa −0°50′ (øvre rand ved
horisonten pluss refraksjon — samme definisjon MET og Yr regner tidene sine fra).
METs Sunrise-API ble vurdert og forkastet: hele bruksområdet er en kveld ute uten
dekning, og vi trenger ikke tidene, vi trenger solas høyde NÅ — som er det tidene
er regnet ut FRA, og den har vi lokalt.

**Og et himmelkompass nede til høyre.** Uten kartet i bildet mister man
himmelretningene helt; man kan stå og se på Karlsvogna uten å vite at man ser
nordover. Kompasset er to ringer i omriss — jordas plan med øst–vest-aksen, og en
loddrett ring med N og S — pluss en rød prikk som viser hvor du ser. Ringene står
stille og prikken flytter seg, så det er noe man leser framfor noe man må tolke.
Ren matte og SVG, ikke en andre 3D-scene: det er et HUD på sytti piksler, og et
andre kamera-regime er den gjelden prosjektet advarer sterkest mot. Rødt er ikke
pynt — rødt lys ødelegger mørkeadaptasjonen minst.

Til sist: teksten i nattmodus følger hovedmenyens 100/125/150-valg. Resten av
3D-overlegget følger systemets tekstskalering, men nattmodus' søkefelt og
infokort er det eneste man faktisk LESER i 3D, og den som har satt større tekst
har gjort det fordi hun trenger den.

---

## 2026-08-27 — v6.0.0: Stjernekikkeren — utforsk himmelen fra kartet

3D-visningen har hatt en astronomisk riktig natthimmel siden v5.27.0, og et
kamera som kan se opp i den. Nå kan man UTFORSKE den. I nattmodus uten vær, når
blikket er løftet mot himmelen, kommer et søkefelt som også er en nedtrekksliste
over det som FAKTISK står over horisonten her og nå: 13 stjernebilder, de
synlige planetene og månen. Velg ett — fra lista, ved å skrive, eller ved å
trykke rett på det i himmelen — og stjernene og strekene lyser opp mens kameraet
retter blikket dit. Infokortet gir navn, latinsk navn, antall stjerner, hvordan
du finner figuren, mytologien bak, en fun fact — og snarveier til de nærmeste
naboene, som er den beste måten å lære seg en himmel. Trykker du på månen, blir
skiva en kule du kan snurre, med navngitte hav og krater og kveldens ekte
skyggelinje. Alt regnes ut på telefonen: stjernene er en bakt katalog fra HYG,
planetene JPLs baneelementer løst med Keplers likning, sol og måne Meeus'
serier. En klar natt på fjellet har sjelden dekning, og et stjerne-API ville
gjort funksjonen ubrukelig nettopp der man står og ser opp.

**Månegloben er en objekt-inspektør, ikke en reise.** Eieren ba opprinnelig om
en tur TIL månen. Det ble forkastet i samråd: det bryter invarianten som gjør
3D-visningen til å stole på — *alt du ser står der det faktisk står, sett fra din
posisjon på kartet* — og det ville krevd et andre kamera-regime, som er den
gjelden CLAUDE.md advarer sterkest mot. Kula henger derfor i månens virkelige
himmelretning, et fast stykke foran kameraet, og ruller like mye som den
parallaktiske vinkelen slik at skyggelinja står som sigden du nettopp så.
Terminatoren er ET EKTE LYS fra solas virkelige retning, ikke en shader-effekt:
en skive KAN ikke skygges av et lys, en kule kan.

**Nattsynet, etter felttest i mørket.** Stjernene og strekene var nesten
usynlige på telefon, og årsaken var ikke smak: `gl_PointSize` og
`LineMaterial`-bredder er i FRAMEBUFFER-piksler, og med `setPixelRatio` opptil 2
ble alt halv størrelse. `LineBasicMaterial.linewidth` ignoreres dessuten helt av
WebGL. Begge er rettet, og størrelsene er nå i CSS-piksler. I tillegg skjuler en
ny maksimer-knapp alt UI unntatt himmelsøket, som flytter seg helt øverst:
hvite flater koster de 20–30 minuttene et øye bruker på å mørkeadaptere.

**En ekte feil i denne PR-en, fanget av røyktesten:** `seMot` kalte
`controls.setPolarAngle(...)`, og OrbitControls i three 0.185 har GETTERE for
polar- og asimutvinkel men ingen settere. Alle 2 738 enhetstester og bygget sto
grønne — 3D krever WebGL, så ingenting som ikke kjører en nettleser kan se det.
Vinklene settes nå slik kontrollen selv leser dem, ved å plassere kameraet i
sfæriske koordinater rundt blikkpunktet. Konvensjonen er three sin egen og er
testet mot `Spherical`, for et ombyttet fortegn ville sendt kameraet til motsatt
side av himmelen uten å kaste. Røyktesten er samtidig strammet
inn på et sted taket pr sjekk ikke dekket: `page.screenshot` etter hver sjekk
sto utenfor det, og et skjermbilde mot en frossen renderer venter i det
uendelige — da henger jobben likevel, og uten at noe navn er skrevet. Nå har
begge tak, hvert `page.evaluate` i stjerne-sjekkene har sitt eget, og jobben og
røyktest-steget har hver sin bakstopper.

**Og en gate-luke som var reell:** røyktesten trigget ikke på `src/lib/**`, så
3D-motorens egne røyk-sjekker kunne hoppes helt over. Denne endringen falt
gjennom den. Den er tettet.

---

## 2026-08-27 — v5.28.0: Stjernehimmelen sto 16 bueminutter feil

Grunnlaget for stjernekikkeren som kommer i 6.0.0. Ingenting nytt å se ennå —
men himmelen står riktigere enn den gjorde, og det var en feil vi shippet i går.

**Presesjonen manglet.** Stjernekatalogen er J2000, mens `lokalStjernetid`
gjelder i kveld. Blander man de to, mangler hele himmelen 26 års rotasjon:
målt til **16 bueminutter i snitt og 22′ på det verste**. Det er en halv
fullmånebredde — usynlig på en telefonskjerm, og likevel galt. En stjernekikker
der man peker på himmelen og sammenlikner med virkeligheten hever terskelen, så
`presesserTilDato` (Meeus 21.3) er nå på plass. Den rigorøse formen og ikke
tilnærmingen, fordi tilnærmingen sprenger nær polene — og Polstjerna er den ene
stjerna alle sjekker.

Fella står dokumentert tre steder, for den er ikke til å gjette: stjerner og
planeter skal presesseres, sol og måne skal IKKE — Meeus' serier gir dem
allerede i middeljevndøgn for datoen. To himmelobjekter i ulike rammer er en
feil ingen test fanger uten at man vet å se etter den.

Polstjerne-testen er verdt en merknad. Første utgave forventet 28′ over hundre
år, fordi det var tallet jeg mente å huske. Riktig svar er 33,4′, og koden hadde
rett. Testen er nå ankret i GEOMETRIEN i stedet: presesjon er en rotasjon om
ekliptikkens pol, så forskyvningen er `rate × sin(avstand fra den polen)`. Et
anker man kan regne seg til er verdt mer enn et anker man husker.

**Stjernene er verifisert mot en uavhengig kilde.** Eieren ba om bekreftelse på
at Lende viser ekte stjerner. Alle 147 er krysssjekket mot `d3-celestial` — en
annen forfatter, en annen pipeline, koordinater i grader istedenfor timer:
median 0,19 buesekund, 95-persentil 0,70″, magnitude-avvik 0,00. Verste treff er
16,3″ på Rigil Kentaurus, som er ekte astronomi (α Centauri har himmelens
største egenbevegelse) og ikke en feil.

**Planetene kan nå regnes ut, uten API.** `lib/tour3d/planeter.js` er JPL-ens
baneelementer pluss en Kepler-løsning: posisjon, avstand, fase, elongasjon og
magnitude for de fem man ser med øyet. Det finnes API-er for dette (JPL
Horizons, astronomyapi.com), og de er utelukket med vilje — hele bruksområdet er
en natt på fjellet uten dekning.

Krysssjekket mot `astronomy-engine`, en uavhengig MIT-implementasjon med full
VSOP87: verste avvik 5,1 bueminutt på Saturn, under ett bueminutt på Merkur,
Venus og Mars. Saturn er verst fordi lineære middel-elementer ikke modellerer
Jupiters perturbasjoner, og det er den kjente prisen for tabellen. De 25
referansepunktene er BAKT INN i testen framfor å hentes: en test som krever nett
er en test som blir skrudd av.

Magnitudene tok en runde til. Et lineært fase-ledd ga Venus −5,9, og Venus kan
ikke bli lysere enn −4,9 — altså en påstand vi ikke kunne innfri om «det lyseste
på himmelen». Almanakkens polynomer fanger sigden, og nå ligger alle fem
innenfor sine virkelige spenn.

**Formasjonene er blitt data det går an å velge.** Baken skriver nå
`FORMASJONER` med id, latinsk navn, stjerne- og linje-indekser og senterretning,
i tillegg til den flate `LINJER`. Senteret regnes av retningsvektorer og ikke av
tall: et snitt av rektascensjoner som spenner over 0h peker midt på motsatt side
av himmelen. Bayer-betegnelsen er dessuten blitt et FELT og ikke bare en
kommentar — 24 av de 147 stjernene mangler egennavn i HYG, og «#74» duger ikke i
et infopanel.

`stjernebildeInfo.js` er den håndskrevne halvparten: mytologi, én fun fact og en
praktisk «finn den» for hver av de tretten. Egen fil fordi `stjerner.js` er
generert og bærer «IKKE REDIGER FOR HÅND». Testen som krever at hver tekst
navngir minst én av sine EGNE stjerner fant tre reelle hull med en gang —
Cassiopeia, Cepheus og Lille bjørn navnga ingen.

**Og en gate-lekkasje ble oppdaget på veien.** Røyktesten trigges på stier, og
`src/lib/**` sto ikke blant dem — bare views, composables og components. Men
`src/lib/tour3d/` ER 3D-motoren de tre 3D-sjekkene trykker på, så en ren
lib-endring kunne lande uten at røyktesten kjørte. Denne PR-en falt gjennom
hullet selv, som er hvordan det ble funnet. `scripts/trenger-ektekart.mjs` har
hatt `^src/lib/` på MÅ-lista hele tida, så gaten som avgjør *om* det bygges et
ekte kart var enig — det var gaten som avgjør *om testen kjører* som manglet
stien.

---

## 2026-08-27 — v5.27.0: Sju justeringer i 3D — og en himmel man kan se opp i

Eieren kom tilbake fra felt med en liste. Sju punkter, og de henger sammen mer
enn lista antyder.

**Skyene er nå en del av værvarselet.** Før sto de på i all dagvisning, og da
var himmelen den samme enten man hadde slått på været eller ikke — skyene sa
altså ingenting. Nå vises de bare med været på, og bare om dagen.
Skyskyggene følger med: flekker på bakken uten skyer over leses som en feil i
kartteksturen, ikke som skygge. Regelen bor i ÉN funksjon
(`oppdaterSkySynlighet`), fordi den avhenger av to uavhengige brytere, og to
steder som setter `visible` etter hver sin halvdel av sannheten kommer i utakt
straks den ene kalles alene.

**Værraden er flyttet over Info og POI-filteret.** Under dem måtte man lese seg
forbi to piller for å komme til det man slo på værmodus for.

**Månen er ikke lenger en tekstur, og natthimmelen er ekte.** Månen var en
`THREE.Sprite` med en 128 px radiell gradient, og eieren meldte at den ikke var
sirkelformet. Det er samme klasse feil som puff-skyene brukte åtte forsøk på:
formen kan ikke reddes i teksturen når det er teksturveien som er problemet. Så
teksturen er ute. En shader som forkaster alt utenfor `r = 1` KAN ikke tegne noe
annet enn en sirkel — uansett driver, mipmap-generering eller fargerom. Og fasen
falt ut som en gratis bonus, siden vi nå eier hvert piksel i skiva.

Med det på plass ble resten mulig: ny ren modul `lib/tour3d/astronomi.js`
(Meeus' korte serier) regner ut hvor sola og månen står, hvor stor del av månen
som er belyst, og hvilken VEI den er skåret — dreid fra zenit og ikke fra
himmelpolen, for det er zenit som er «opp» på en skjerm. Stjernene kommer fra
en bakt katalog (`scripts/bygg-stjerner.mjs` → 147 stjerner fra HYG-databasen,
J2000) og står der de faktisk står over dette kartet i kveld, med
størrelse etter magnitude. Tretten stjernebilder tegnes med svake linjer —
uten dem er 147 riktige punkter ikke til å skille fra 160 tilfeldige.

Koordinatene er bakt og ikke skrevet for hånd, fordi de er det eneste her som
kan være FEIL uten at noe ser rart ut: en stjerne 2° på skeive er en stjerne,
bare på feil plass. Formlene er verifisert mot Meeus' egne gjennomregnede
eksempler (månens lengde innenfor 0,003°, lyssidens posisjonsvinkel 285,04° mot
bokas 285,0°), og Polstjerna står i nord i en høyde lik breddegraden.
Sol-retningen som skyggelegger terrenget er IKKE rørt: den er låst til
hillshade-azimuten som er bakt inn i karteksturen.

**Stiene faller ikke lenger ut av visningen.** Manglet DEM-en en høyde, ble den
0 — havnivå — og stinettet plunget rett ned fra fjellsida og løp videre langs et
sjøplan hundrevis av meter under terrenget. Det er de røde strekene i eierens
nattbilde. Nå brytes linja der terrenget mangler; resten av stien tegnes som
før. Nålene beholder havnivå-fallbacken med vilje, og det står nå hvorfor:
`terrainGrid` flater noData til havnivå, så der DEM-en mangler ER det tegnede
terrenget på 0. En nål på 0 står altså PÅ bakken som vises. En sti er en
sammenhengende strek fra ekte terreng og NED dit, og det er streken man ser.
I tillegg melder viseren nå fra når en stor del av utsnittet mangler
høydedata — en nødløsning man ikke kan se at man ser på, er verre enn
nødløsningen selv.

**Man kan se opp.** Det var ikke mulig før: OrbitControls ser alltid PÅ
blikkpunktet, så 85° fra senit var et blikk nesten vannrett, og videre kom man
ikke. Nå er gesten en FORTSETTELSE av draget — står orbiten på taket og fingeren
dras videre oppover, løftes blikket opp i himmelen, og samme finger nedover
lander deg i kartet igjen. Ingen ny knapp; topprada har alt fem-seks.

Fortegnet var snudd i første utgave, og det er verdt å merke seg HVEM som fanget
det: enhetstestene sto grønne hele veien, fordi de tester regelen og ikke
retningen. `OrbitControls.rotateUp` gjør `phi -= dy`, så et drag OPPOVER er det
som senker blikket mot horisonten — retningen som fortsetter forbi den er altså
opp, ikke ned. Det var røyktesten i Chromium som sa det, og den fanget samtidig
at et venstre-drag i denne appen panorerer og ikke roterer.

Det avdekket en ekte feil: kuppelen, stjernene og månen sto i ORIGO, mens den
frie riggen slipper kameraet 3 × arkets største mål unna. På et 3×3-ark av 5 km
er det 45 km — altså utenfor sin egen himmel på 25 km. Himmelen følger nå
kameraet, så den ligger i det uendelige uansett hvor man flyr, og månen vokser
ikke lenger når man nærmer seg den.

**Og teksten i 3D-overlegget er lagt om fra px til rem**, så telefonens egen
tekststørrelse-innstilling slår gjennom. Chrome på Android skalerer
rot-fontstørrelsen etter Tilgjengelighet → Tekstskalering; faste px gjør det
aldri. Tailwinds avstandsskala er også rem-basert, så polstring og knappehøyder
vokser i takt av seg selv. Resten av appen er fortsatt px — 3D er første flate
som følger systemet, og det er en bevisst start.

---

## 2026-08-26 — v5.26.3: Høyfjellet var fortsatt grønt — gaten spurte om feil ting

Eieren så på et Turkart over høyfjell og meldte at det fremdeles var grønt.
Han hadde rett, og det var ikke gamle kart: det var en feil i gaten fra
v5.26.1.

Gaten spurte **«bærer arket N50-skog?»**. Over tregrensa er svaret legitimt
nei — og da ble arket stående med Turkarts «her er skog»-påstand. Målt:
Hardangervidda kom ut med 151 myrflater og null skogflater. Flisene lastet
altså helt fint; vi VISSTE at det ikke var skog der. Arket ble malt grønt
likevel. Jo mer alpint arket var, jo sikrere ble det grønt — stikk motsatt av
hensikten. Rondvassbu og Besseggen slapp unna bare fordi utsnittene fanget litt
bjørkeskog i dalsidene.

**Riktig spørsmål er DEKNING, ikke innhold.** «Ingen skog» er et svar når
flisene er lest, og et ikke-svar når de ikke er det — og de to ser like ut fra
mapBuilder, siden `n50ArealFetcher` aldri feiler hardt. Fetcheren rapporterer
derfor `dekning` i statusen sin: vi ba om de flisene manifestet sa fantes, og
fikk lest dem. `createMapFlow` og `mcp/headless` sender flagget videre til
`buildSvg` — begge to, fordi et sprik mellom app og headless er nøyaktig det
vann-stacken brukte månedsvis på.

Skog på arket merker det fortsatt av seg selv, som reserve for kallere som ikke
sender flagget (MCP-verktøy, tester, eldre kallsteder): finnes det skog, er
dekningen uansett bevist.

Verifisert i begge retninger mot de ekte flisene: Hardangervidda og Rondvassbu
får nå åpen bakgrunn, Nordmarka likeså — og et ark utenfor det bakte området
beholder påstanden, som det skal.

Fire nye tester, blant dem den som betyr mest: et HELT tomt ark med dekning
skal merkes. Bart fjell uten myr, skog eller bre er et svar, ikke et hull.

---

## 2026-08-26 — v5.26.2: Historikken skal ryddes ved neste bake

Ikke en kode-endring — en beslutning skrevet ned der den blir lest.

v5.26.1 la 117 MB bakte fliser i repoet. `.git` er nå 200 MB pack, og
**gh-pages har 323 commits** som hver bærer et helt `dist/`. Flisene er
GENERERTE — de kan bakes på nytt fra Geonorge når som helst — så gamle utgaver
har null verdi, men de blir liggende i git for alltid. Hver bake som endrer
flisene legger ~117 MB på toppen.

Notatet står tre steder, fordi det er tre steder man er når det blir relevant:
arealdekke-seksjonen i CLAUDE.md, toppen av `bygg-n50-areal.yml` (der man står
rett før man kjører en bake), og ved gh-pages-steget i
`build-vardasen-map.yml`.

Rekkefølgen er med vilje: **gh-pages først**, fordi den er gratis. Grenen er ren
generert output, ingen har noe der å miste, og en orphan-branch med force-push
fjerner 323 utgaver av nettstedet i én operasjon. **master etterpå**, som en
egen bevisst `git filter-repo` — den omskriver delt historikk, og selv med én
eier skal det ikke skje som biprodukt av en bake.

GitHubs grenser for kontekst: 100 MB per fil er hard sperre (største flis er
2,4 MB), 5 GB repo er der GitHub tar kontakt, og 1 GB er hard grense for det
publiserte Pages-nettstedet (`dist/` er 133 MB). Ingen er nære — men
gh-pages-veksten er monoton, og den løper først.

---

## 2026-08-26 — v5.26.1: Skogen, myra og breene er på kartet — landsdekkende

Rørene sto ferdige i v5.26.0. Nå er dataene der: **207 fliser, 117 MB, 883 903
flater** bakt fra Kartverkets N50 Arealdekke og servert statisk ved siden av
appen — 648 577 myrflater, 232 652 skogflater og 2 674 breflater, hvorav
115 755 har hull. Største flis er 2,4 MB; det er det appen laster per kartrute.

**Størrelsen traff anslaget.** Buskerud-målingen ga 6,0 MB mot myrens 3,1, og
framskrivingen sa 110–120 MB nasjonalt. Fasiten ble 117. Det er innenfor det
`public/` bærer, så R2-omveien er fortsatt unødvendig — og vi beholder det
`public/` gir gratis: samme opprinnelse som appen, ingen CORS, ingen nøkler,
ett deploy som holder app og dataformat i synk, og service worker-en som
cacher flisene offline.

**Skruene er per type, og det er derfor det går opp.** Myr står på 4 m
forenkling og 2 500 m² minsteflate, uendret fra v5.25.0 — de flisene skulle
ikke skrives om. Skog står på 8 m og 5 000 m²: en skogteig er kilometervis av
kant der hver meter koster byte og ingen av dem er synlige i 1:10 000, mens en
myr bæres av hvert eneste knekkpunkt. Isbre har myrens fine tall, fordi breene
er få og formen deres er poenget.

**Bre-navnene tok to runder, og den andre er verdt å skrive ned.** Første bake
ga 608 navn, og de store var riktige — Jostedalsbreen, Hardangerjøkulen,
Svartisen, Folgefonna, Okstindbreen, Blåmannsisen, alle med plausible
koordinater. Men blant dem sto «Adels-», «breen», «breene» og «skavlen» som
selvstendige navn. `N50_Stedsnavn_tekstplassering` er en annotasjons-tabell der
en lang etikett deles over FLERE rader, én per tekstlinje: `streng` er radens
fragment, `fulltekst` er hele navnet og står på hver rad. Kandidatlista hadde
begge, i feil rekkefølge. Uten fiksen ville «breen» stått alene på kartet.

Dedupe-nøkkelen er samtidig gjort grovere, fra tre desimaler til to (~1 km):
med `fulltekst` gir en flerlinjet etikett N like navn på nesten samme sted, og
Okstindbreen sto uansett med tre rader innenfor to kilometer. Resultatet er 548
navn, «Adelsbreen» hel, Okstindbreen som én — og Jostedalsbreen med to, tjue
kilometer fra hverandre, som er riktig for en bre av den størrelsen.

**Den andre baken beviste noe verdt å vite: flisene er byte-identiske.** Bare
`isbrenavn.json` og `manifest.json` endret seg mellom de to kjøringene. Baken
er deterministisk, så en re-kjøring for å rette navnene koster ikke brukerne en
ny nedlasting av 117 MB.

Fra nå slår `data-areal="skog"` inn på hvert nybygd ark i dekningsområdet:
Turkarts «her er skog»-påstand viker for kilden, bakgrunnen blir åpen-tonen, og
skogen males oppå fra N50. Høyfjellet skiller seg fra granskogen. Kart bygget
før dette, eller uten dekning, beholder påstanden — merkelappen står på arket.

---

## 2026-08-26 — v5.26.0: Skogen ble aldri utelatt — den ble aldri bedt om. Og breene er på kartet

**Diagnosen først, fordi den er kortere enn man skulle tro.** Skogen manglet ikke
av en datamengde-grunn. Bake-scriptet klassifiserte `Skog` fra første dag,
flis-formatet hadde plass til den, klienten hadde taggen klar, og `arealMerge`
sto ferdig til å la OSM-skogen vike. Det som manglet var én streng: `--typer`
sto på sin default `myr`, og `bygg-n50-areal.yml` hadde ingen knott for flagget.
Det fantes altså ingen vei fra Actions-fanen til skogen, uansett hvor mange
ganger jobben ble kjørt. Manifestet sa ærlig `typer:["myr"]` hele veien.

En default som representerer et ferdig avklart mellomsteg er en felle, og denne
sto i to leveranser. Nå er defaulten `myr,skog,isbre` — man må be om mindre, ikke
om mer — og workflowen har feltet, dokumentert der man ser det.

**Størrelses-grensa er ekte, men den gjelder noe annet.** Myr ble 57,9 MB med
4 m forenkling og 2 500 m² minsteflate. En skogteig er kilometervis av kant der
hver meter koster byte og ingen av dem er synlige på et kart i 1:10 000; en myr
bæres av hvert eneste knekkpunkt. Én felles skrue måtte derfor valgt mellom å
ødelegge myra eller å bære skogen dyrere enn `public/` tåler. Skruene er nå
**per type** — `--toleranse myr=4,skog=8`, `--minareal myr=2500,skog=5000` — og
manifestet skriver dem per type, fordi ett tall der ville løyet. Myrens tall står
uendret med vilje: en bake som rørte dem ville skrevet 206 fliser på nytt og
sendt hver bruker ut i en full nedlasting for en forskjell ingen kan se.

**Isbre er en ny kode, 410, og den er ikke ISOM.** ISOM 2017-2 har ingen bre —
sportskart tegnes ikke på is. Norske turkart gjør det, og konvensjonen er hvit
flate med en svak blågrå kant. Kanten er ikke pynt: hvitt mot en lys
åpen-mark-tone har nesten ingen flate-kontrast, så uten den forsvinner breen
nøyaktig i det terrenget der breer finnes. Egen lag-bryter («Isbre»), egen farge
i alle elleve temaer, og en test som håndhever at hvert tema skiller breen fra
sin egen bakgrunn på flate ELLER kant.

**Bre-navnene er punkter, ikke flate-tagger.** N50 Arealdekke bærer ingen navn,
og Jostedalsbreen ville uansett fått ETT navn der kartet trenger armenes —
Nigardsbreen, Briksdalsbreen, Austdalsbreen. Baken henter dem derfor fra
N50s stedsnavn-lag til en egen `isbrenavn.json`, og mapBuilder etiketterer dem på
punktet. To kilder som ikke er avhengige av hverandre: `arealMerge` lar en
NAVNGITT OSM-bre overleve N50-undertrykkingen, siden et navngitt OSM-polygon er
den eneste navnekilden vi har der bake-navnene ikke rekker. Navne-passet i baken
er best-effort og logger hva det SÅ — Geonorge er blokkert fra utviklings-
sandkassene, og et gjettet feltnavn er nøyaktig feilen som lot den første
areal-kjøringen laste ned 166 MB og melde «success» med null flater.

**Høyfjellet skiller seg nå fra granskogen.** Turkart hevdet skog gjennom
bakgrunnsfargen — en bevisst kartografisk påstand, og riktig så lenge vi ikke
visste bedre. Med ekte data gjaldt påstanden fortsatt over alt, og rett over
tregrensa var arket like grønt som skogen under. CLAUDE.md sa hva som måtte
skje: den grønne bakgrunnen skal vike for kilden. Det gjør den nå — men **per
ark, ikke per tema.** `mapBuilder` setter `data-areal="skog"` på rot-SVG-en når
arket faktisk bærer N50-skog, og arkets eget stilark bytter da `--bg` til temaets
`--bg-apen`. Et kart bygget offline, med feilende fliser, eller før baken fantes,
har ingen skog å vike for og beholder påstanden. `n50ArealFetcher` feiler aldri
hardt, så «ingen fliser» ser ut som «ingen skog her» — uten den gaten ville en
mislykket henting gitt nøyaktig det tomme arket Turkart-temaet finnes for å
unngå. `--bg-apen` settes for ALLE temaer (lik den vanlige bakgrunnen der det
ikke er noe skille), fordi fallbacken i regelen er katalogens kremgule og et
mørkt tema uten variabelen ville fått lyst ark. Verdien må være en ren farge, og
en test håndhever det: `--bg: var(--bg-apen, var(--bg, …))` er en syklus, og CSS
gjør da hele deklarasjonen ugyldig.

Haloene i Turkart følger den lyse tonen nå, ikke den grønne. En blek halo er
lesbar mot BÅDE grønn skog og lys åpen mark; en grønn virker bare mot det ene.

**Én felle i flis-formatet er verdt å skrive ned.** `isbre` er lagt BAKERST i
`TYPER`, aldri i midten: rekkefølgen ER kodingen, så de fire første indeksene må
stå. Og `n50ArealTilElementer` faller ikke lenger tilbake på myr for en ukjent
type — den dropper flata. Fallbacken var ufarlig så lenge formatet ikke kunne
utvides; i det øyeblikket det kan, betyr den at en klient som ikke kjenner
`isbre` maler Jostedalsbreen som myr. Å droppe flata er feil på en måte man ser.

Gater: 2 579 tester (29 nye), `npm run build`, `npm run boot:workers`,
`npm run mcp:protokoll`. Kontrast-testene er verifisert i BEGGE retninger —
grønne på riktig kode, røde når `backgroundApen` settes tilbake til den grønne
tonen — for en sjekk som ikke kan feile er verre enn ingen sjekk.

**Flisene er ikke bakt i denne PR-en.** Koden er klar; kjør «Bygg
N50-arealdekke» med `bare mål` først og les tallene per type, som myr-baken
gjorde. Fram til den kjøringen er `typer:["myr"]` fortsatt sannheten i
manifestet, og kartet oppfører seg nøyaktig som før — det er hele poenget med at
merkelappen står på arket.

---

## 2026-08-26 — v5.25.6: Kanthåndtakene er strek, ikke form — og hjørnene har rett vinkel

De åtte utvidelses-håndtakene tegnes nå som bare de TO sidene av trekanten som
peker utover: en tykk vinkel med runde ender og rund spiss, uten grunnlinje og
uten fyll. Figuren er strek og ikke form, og legger seg over kartet uten å dekke
noe av det — den grønne fyllte trekanten fra v5.25.5 leste fortsatt som et objekt
oppå arket. Hjørne-håndtakene har fått RETT vinkel i stedet for 60°: dreid 45°
blir beina parallelle med arkets to kanter, så merket leser som et hjørne-merke
framfor en pil som tilfeldigvis står på skrå. Beinet er 19 px mot langsidenes 26,
fordi hjørne-merket ligger langs kanten og ikke på tvers av den. Utstikket er
uendret, så plasseringen fra v5.25.5 står: langsidene flukter med arkkanten, og
hjørne-merket havner ~3 px utenfor hver av de to kantene det favner.

Fargen er sort på lyse kart og hvit på mørke, og den avgjørelsen kommer fra
KARTETS tema (`isDark`) og ikke app-chromets. Det er ikke en detalj: turkart,
print og padling er lyse kart som normalt vises med mørkt app-chrome, så
`--color-ink` — det opplagte valget — ga åtte nesten usynlige hvite vinkler på
kremgul bakgrunn. Lesbarheten mot svarte stup og hvite konturer, som den runde
flaten holdt oppe før, ligger nå i en myk skygge i motsatt tone.

Den nye sjekken står SIST i lista, og det er ikke tilfeldig: den setter
kart-temaet, og kart-temaet er inngangsverdien for 3D-visningens dag/natt.
Første plassering var midt i lista, og da arvet sol/måne-sjekken et lyst kart
der den før arvet Curves — dag→natt-trykket re-baket 4096²-teksturen og
blokkerte hovedtråden forbi klikkets timeout. Sjekken var riktig, plasseringen
var feil, og røyktesten fanget det i CI.

Fargefeilen kan ikke fanges av en enhetstest — valget bor i en CSS-klasse mot en
computed — så røyktesten har fått en ny sjekk som setter et lyst og et mørkt
kart-tema selv og måler den FAKTISKE luminansen av streken mot kartets `--bg` i
begge. Den er verifisert i to retninger: grønn på riktig kode, rød på nettopp
`--color-ink`-varianten. Den setter dessuten temaene sine selv i stedet for å
måle det den arver — sjekken foran slutter på et mørkt tema, og en arvende
utgave ville bestått den lyse målingen uten å ha sett feilen den finnes for.

---

## 2026-08-26 — v5.25.5: Kanthåndtakene er trekanter utenfor kartkanten

De åtte utvidelses-knappene var runde, mørke skiver på 38 px som sto oppå
arkkanten, og de dominerte kartet de skulle ramme inn. Nå er hvert håndtak en
likesidet trekant på 26 px — fylt i pil-grønn med en tynn glorie i temafargen,
som gjør samme lesbarhets-jobb mot svarte stup og hvite konturer som den runde
flaten gjorde, i en form som ikke tar plassen til en knapp. Trekanten er dessuten
flyttet UT av kartet: geometrien skyver håndtakets punkt halve trekant-høyden
utover langs den roterte retningsaksen, så basen flukter med arkets ytterkant på
langsidene og har midtpunktet i hjørnet på diagonalene. Utover-vektoren regnes
fra retningen og ikke fra «anker minus arkets senter» — for et avlangt ark går
senter→hjørne ikke i 45°, og et senter-avledet utstikk ville skjøvet
hjørne-trekantene på skrå av sin egen spiss. Treffområdet er uendret på 48 px og
sentrert på det samme punktet: fingeren skal treffe der brukeren sikter, og en
26 px trekant er for liten å sikte på med hansker.

---

## 2026-08-25 — v5.25.4: sti-prikkene sto for spredt

507 «stitråkk — vanskelig» er den vanligste stien i norsk utmark: umerket
N50-sti og umerket turrute havner der. Den rendres som prikker, og lufta mellom
dem var for stor — mot ut.no leste den som spredte flekker mer enn som en sti.
Årsaken var at 505 og 506 ble strammet i v12.0.15 mens 507 ble stående: 0,2 mm
luft i ISOM-basen og 0,3 mm i Turkart, Padling, Natt og Print. Landets vanligste
sti var dermed den svakeste på kartet, og feilen var usynlig i kode fordi tallene
ser små og like ut uansett hva de betyr.

Enhetene er verdt å skrive ned, for de er ikke opplagte: `1mm` i en SVG med
viewBox i METER blir 96/25,4 = 3,7795 brukerenheter, altså 3,78 m på bakken.
Målt i nettleseren, ikke utledet. Stiplingen har derfor fast bakke-størrelse, og
forholdet dash:gap er det samme ved enhver zoom — det er forholdet, ikke tallene,
som avgjør om linja leses som en sti.

Målet som nå håndheves er BLEKK-ANDELEN, altså hvor stor del av linja som er
mark: `(dash + widthMm) / (dash + gap)`, siden round linecap legger en halv
strekbredde i hver ende. Under ~50 % leses linja som flekker. Basen gikk fra
45 % til 62 % (periode 0,83 → 0,60 m) og temaene fra 33 % til 54 %
(1,25 → 0,98 m).

Merk hva som IKKE er gjort, og hvorfor: 507 er ikke satt like tett som 505.
`kartStiler.test.js` håndhever at periode(507) > periode(505) i hvert tema,
fordi 507 SKAL lese glisnere — «vanskelig å følge» er hele betydningen. Første
forsøk satte temaene til periode 0,15 mm og brøt den invarianten i fire temaer.
Tettheten er derfor hentet ut ved å gjøre marken lengre (0,03 → 0,06 mm)
samtidig som lufta ble kortere (0,30 → 0,20 mm), som holder seg under taket.

Én kobling er kjent og urørt: `strek.sti`-multiplikatoren i kartstilene (Turkart
1,3, Natt 1,4, Print 1,45) skalerer strekBREDDEN men ikke stiplingen, så
blekk-andelen holder eksakt bare ved multiplikator 1. Prikkene blir fetere uten å
komme nærmere. Egen sak.

---

## 2026-08-25 — v5.25.3: røyktesten hentet hele historikken for én blob

Røyk-jobben brukte 5 min 29 s, og stegtidene fra v5.25.2-PR-en peker på et sted
ingen hadde mistenkt: `actions/checkout` med `fetch-depth: 0` sto for 2 min 39 s
av dem, mens CI-jobbens grunne checkout av samme commit tok 3 sekunder. Repoet
har bare rundt 51 commits, men et `.git` på 100 MB — genererte kart-SVG-er ligger
i historikken — så «kort historikk» er ikke det samme som «billig å hente».
Hypotesen før målingen var at Chromium-nedlastingen var synderen; den er 20
sekunder, og en cache der ville spart omtrent ingenting netto. Derfor er det
checkout som er fikset, ikke den.

`fetch-depth: 0` sto der fordi navnediff måler MapView.vue mot `origin/master`,
og den trenger nøyaktig ÉN blob: fila på master-tippen. Den hentes nå i sitt eget
steg. Merk formen: `git fetch origin master` er IKKE nok på en grunn klone — der
lagrer den bare i FETCH_HEAD og avvises i tillegg med «shallow roots are not
allowed to be updated», så `refs/remotes/origin/master` blir aldri opprettet og
navnediff feiler på at den ikke finner fila. Med full historikk var det checkout
som skaffet refen, så linja som allerede sto der var i praksis en no-op — den
feilen ville først vist seg i det øyeblikket noen gjorde klonen grunn. Riktig form
er eksplisitt refspec: `git fetch --depth=1 origin
+refs/heads/master:refs/remotes/origin/master`, verifisert mot en ekte grunn
klone i begge retninger.

Deploy-workflowen har samme `fetch-depth: 0` og er bevisst urørt: den pusher
`dist/` til gh-pages fra et git-worktree, og en grunn klone der er en risiko som
ikke kan prøves utenfor en ekte deploy. Gevinsten er to minutter på en jobb som
kjører etter merge og ikke blokkerer noen.

Den nest største posten er kart-byggingen: `--ektekart` henter et ferskt
Vardåsen-kart fra Kartverket + OSM og koster ~2 av jobbens ~3 minutter. Sju av
tjue sjekker krever det, og de gates nå på hva endringen faktisk rører. Merk hva
gaten IKKE er: «rører endringen kart-pipelinen» var den første formuleringen, og
den er feil. De sju sjekkene dekker useNavnLod, useViewportCull, useGhostTiles,
useKartSok, useKartEksport, useGestPerf og Viewer3D + vaerHimmel — composables og
komponenter, ikke pipelinen. En ren pipeline-gate ville hoppet stille over
navn-LOD-sjekken på en PR som endrer nettopp useNavnLod. Lista er derfor de sju
domenenes egne filer pluss `src/lib/**`, `MapView.vue` (den komponerer alle sju)
og testen selv. Logikken bor i `scripts/trenger-ektekart.mjs` med tolv
enhetstester, og ukjente stier faller til den dyre siden med vilje: et nytt
domene er dekket av seg selv, og det er kjente-men-ulistede stier som er fella —
derfor står det en påminnelse i røyktesten der `krever: 'ektekart'` leses.

---

## 2026-08-25 — v5.25.2: kanthåndtakene viker for chromet

De åtte lende-pilene var siden v5.19.2 alltid synlige og klampet 28 px inn fra
viewportens ytterkant, så de fulgte skjermen framfor arket. De var dermed
tilgjengelige, men landet under toppbaren, modus-chip-raden, målestokken og
FAB-klyngen — og en knapp man ser men ikke kan trykke er verre enn en knapp som
ikke er der. Klampen er nå erstattet av en TRYGG RAMME (`edgeSafeFrame`):
rektangelet i kart-wrapperen der ingen annen kontroll bor. Innenfor den gjelder
to regler. Er arkkanten en retning utvider på nær nok rammen, står håndtaket PÅ
kanten og følger den gjennom pan, zoom og rotasjon — panorerer du mot nord,
kommer nord-håndtaket til syne av seg selv, og bare det. Hvilke akser som teller
følger retningsvektoren, så nord kommer fram når nordkanten er på skjermen
uansett hvor langt øst man har panorert, mens nordøst krever at hjørnet er nært.
Er kanten derimot ikke på skjermen, dokker håndtaket til en fast plass på rammen
(hjørne eller kant-midtpunkt — det statiske åtte-knapp-oppsettet), og dokkede
håndtak vises bare i et fem sekunders vindu etter en handling som viser formatet:
kartet blir klart, «Sentrer» trykkes, en utvidelse er ferdig, eller man holder
inne et håndtak. Knappen har samtidig fått en flate å stå på — halvgjennomsiktig
`--color-overlay` med backdrop-blur — i stedet for bare en hvit ring, som
forsvant i konturene og stupene, og pila er grønn (`--pil-farge`, egen token
fordi den må snu i lyst tema) i samme betydning som ellers i appen: dette legger
noe til.

---

## 2026-08-25 — v5.25.1: Myra fikk en bunnflate

Eieren bygde et kart ved Rakkesetermyr i Nordmarka og meldte at han ikke så myr. Målingen viste at den var der hele tiden — flisene har 1 571 myrflater i Nordmarka, og klienten leste dem — men på Turkarts grønne bakgrunn leste de blå stripene som «litt striper» der UT.no viser en tydelig egen overflate. Han fant det selv ved å se nærmere: «mulig myra er der likevel, men den forsvinner litt på lysegrønn bakgrunnsfarge».

Årsaken er at myra tegnes som blå streker rett på underlaget, uten noe under. På ISOMs kremgule bakgrunn har stripene nok kontrast alene; på grønt har de det ikke. UT.no løser det med en lysere bunn under stripene, og det er nå mulig: mønsterets bunnflate emitteres alltid og er themebar (`--pattern-<navn>-fill`), lagt som inline style fordi `var()` ikke virker i SVG-presentasjonsattributter — samme felle punktsymbolene gikk i i v2.4.29. Uten tema-variabel og uten katalog-bakgrunn blir den `none`, så **Lys (ISOM) er byte-identisk med før**.

Turkart, Padling, Print og Natt gir nå myra en lys blåhvit bunn med kraftigere strek. To nye tester verner grepet: hvert kartstil-tema MÅ sette bunnflaten, og bunnen får ALDRI være samme farge som stripene — faller de sammen, blir mønsteret en flat flate, og da er fast myr (308) umulig å skille fra utrygg (309), som kun skilles av strektettheten. Det er samme regresjon den eksisterende «INGEN tema flater ut myra»-testen verner mot, bare gjennom en annen dør.

---

## 2026-08-25 — v5.25.0: Myra er på kartet

Ved Briskemyrputten i Drammensmarka viser UT.no en myr som dekker det meste av utsnittet. Lende tegnet bare selve putten. Nå er myra der: **206 fliser, 56 MB, 643 274 flater over 20 699 km²** bakt fra Kartverkets N50 Arealdekke og servert statisk ved siden av appen. I det aktuelle utsnittet finner klienten 26 myrflater, seks av dem med hull.

**Størrelsen ble avgjort på tall, ikke antakelse.** Buskerud alene ga 3,1 MB, og en naiv framskriving landet på 80–100 MB — over grensa der stinettet konkluderte at data må ha egen lagring. Landsmålingen viste 57,9 MB. Buskerud er myrrikt; snittet er lavere. Hadde vi gjettet, ville vi flyttet hele settet til R2 uten grunn og mistet det `public/` gir gratis: samme opprinnelse som appen, ingen CORS, ingen nøkler, ett deploy som holder app og dataformat i synk, og service worker-en som cacher flisene offline.

**Lag-navnet ble også målt.** Første kjøring lastet ned 166 MB Buskerud, fant null myrflater og meldte «success» — filteret `/arealdekke.*flate/i` var gjettet, og N50 heter `N50_Arealdekke_omrade`. Baken logger nå alle lagnavn når filteret bommer og hele objtype-fordelingen når det treffer, og en nedlasting uten en eneste flate gir `exit 1`. En gate som ikke kan feile er verre enn ingen gate; det er samme stillhet som lot MCP-Workeren bygge kart uten stinett i atten versjoner.

Fra samme måling: N50 har `Skog=88517` og `ÅpentOmråde=112020` nasjonalt i samme lag. Baken kan alt bære skog (`--typer myr,skog`), og manifestet lister hvilke typer flisene faktisk inneholder, så `arealMerge` ikke undertrykker OSM-skogen på tomt grunnlag. `ÅpentOmråde` bæres bevisst ikke: når Turkart-bakgrunnen blir den nøytrale åpen-tonen, ER åpenhet standardtilstanden, og 112 020 flater som maler bakgrunnen på nytt er datamengde uten et eneste nytt piksel.

To feller ved nasjonale bakes er skrevet inn i workflowen, begge som følge av feil gjort her: kjør ÉN nasjonal jobb om gangen (to samtidige nedlastinger av 2,5 GB kvelte hverandre — 19 min alene ble 40+ sammen), og push ikke til grenen mens en bake kjører (jobben sjekker ut én commit og pusher flisene tilbake til slutt).

---

## 2026-08-25 — v5.24.0: N50-myr — rørene er lagt, dataene mangler ennå

Eieren sammenlignet Briskemyrputten i Drammensmarka med UT.no: der UT viser en myr som dekker det meste av utsnittet, tegnet Lende bare selve putten. Årsaken er den samme som for stinettet i sin tid — OSM er tynt i norsk utmark, og `natural=wetland` finnes rett og slett ikke der. N50 har myra.

Denne leveransen bygger **hele røropplegget** for N50 arealdekke, etter nøyaktig samme oppskrift som stinettet: et kompakt flis-format (`n50ArealPakke.js`, varint-pakkede ringer med hull, ~5× mindre enn GeoJSON før gzip), et bake-script som laster ned fra Geonorge og skriver fliser (`scripts/bygg-n50-areal.mjs`), en klient som leser dem (`n50ArealFetcher.js`), og en delt sammenslåing (`arealMerge.js`). Nedlastings-maskineriet som sti-baken hadde alene er trukket ut til `scripts/geonorgeN50.mjs` og deles nå av begge — det er dyrekjøpt kunnskap om Geonorges API som ikke skal finnes i to kopier.

**Sammenslåingen er delt mellom app og headless FRA FØRSTE LINJE.** Vann-stacken lærte oss hva to varianter koster: headless hadde sin egen grovere versjon i månedsvis, og MCP-bygde kart mistet elvene sine uten at noen gate så det. Prinsippet er også arvet derfra — en kilde er autoritativ for DET DEN LEVERER. N50-baken bærer i dag myr og ingenting annet, så `arealKildeFlagg` avleder undertrykkelsen av hva flisene faktisk inneholder. Legger noen skog til baken senere, blir `harSkog` sann av seg selv, og OSM-skogen viker uten at `arealMerge.js` må røres. Formatet har allerede plass til den.

**Flatene klippes ikke på flisgrensene, de dupliseres.** En linje kan deles på grensa; en flate ville krevd ekte polygon-klipping med hull-håndtering, og gevinsten er null når en myr er noen få km mot en flis på ~55 × 35 km. Leseren dedupliserer i stedet — nødvendig, siden myr-mønsteret er halvgjennomsiktig og en dobbelt-tegnet flate ville lest som «utrygg myr».

**Dataene er IKKE med ennå, og det er med vilje.** Flater er tyngre enn linjer, og myr dekker ~9 % av Norge; stinettet ble 12 MB, men vi vet ikke hva dette blir. Bake-workflowen har derfor «bare mål» som standard: den laster ned, måler og skriver ingenting, så arkitekturvalget — statiske filer i `public/` eller egen lagring — tas på tall. Det var rekkefølgen sti-baken brukte, og den sparte oss for et feilvalg. Hele klient-siden tåler at flisene ikke finnes: uten dem får kartet bare OSM-myra, som før.

Alt er verifisert med 2 496 tester, `npm run build` og `npm run boot:workers`. Workeren får `N50_AREAL_BASE` av samme grunn som den fikk `N50_STI_BASE`: uten den bygger skyen kart uten myr, helt stille.

---

## 2026-08-25 — v5.23.1: Sti-stiplingen leses som stiplet

Eieren tok v5.23.0 med ut og meldte at stiene fortsatt så heltrukne ut: strekene var «alt for lange, de bør være en tredjedel så lange, altså mye tettere — nesten prikkeform». Stiplingen er derfor kortet fra 0,36 mm (ISOM-spec) til **0,12 mm strek og 0,11 mm luft** — nøyaktig en tredjedel av spec-en, og en rytme som er nesten tre ganger tettere. Stitråkk (507) er samtidig gjort glisnere, ikke tettere, så «vanskelig å følge» fortsatt skiller seg fra en tydelig sti nå som begge er korte.

**Papir viste seg IKKE å være unntaket vi antok.** v5.23.0 ga Print bevisst lengre strek, med den plausible begrunnelsen at fin stipling flyter ut i blekk-spredning ved 1:10 000. Eieren så på et ekte Print-kart at det er nettopp der problemet er verst: lange strek smelter sammen med det øvrige svarte linjeverket, og stien slutter å være en sti. Alle fire kartstilene — Turkart, Padling, Natt og Print — deler nå samme rytme. Orientering er urørt; der ER ISOM-spec-en poenget.

Fire nye tester per kartstil verner tettheten mot å drive tilbake: strek på høyst en tredjedel av spec-lengden, minst dobbelt så tett rytme, 507 fortsatt glisnere enn 505, og Print identisk med Turkart. Den siste finnes fordi antakelsen om papir var plausibel nok til å bli gjort én gang, og da bør den ikke kunne gjøres stille en gang til.

---

## 2026-08-24 — v5.23.0: Kartstil — ett valg som setter hele uttrykket

Eieren sammenlignet Lende over Tverken med UT.no og Vegkart og pekte på tre ting: skogen manglet, en stor myr manglet, og de fire forhåndsvalgene skilte seg for lite fra hverandre. Utforskingen viste at han hadde rett på en mer grunnleggende måte enn klagen antydet. **Forhåndsvalgene endret ikke ett eneste piksel-uttrykk** — de var rene lag-lister, og «Detaljert» skilte seg fra «Tur» på ni lag-nøkler hvorav seks sjelden har data i innlandsterreng. I praksis var hele forskjellen gårdsnavn og gjerder. Og av åtte temaer var bare to faktiske kartstiler; de seks andre var monokrome stemninger.

**Kartstil er nå ett begrep som binder de fire aksene som aldri visste om hverandre** — tema, lag, strektykkelse og sti-farger. Fem stiler med reell visuell kontrast: Turkart (grønn grunntone, brune høydekurver, tydelig stiplede stier), Orientering (dagens ISOM urørt), Padling (sjøen i forgrunnen, land dempet), Natt og Print (blekk på papirtone, relieff og GPS-spor av). Tre av temaene er nye. **«Detaljert» er fjernet, ikke omdøpt:** et navn som lover detaljrikdom og leverer to lag er verre enn ingen knapp. De frie knottene er ikke borte — de ligger under «Tilpass» og seedes fra kartstilen, så man justerer fra et designet utgangspunkt i stedet for fra ingenting. Sti-fargene har fått fem navngitte paletter; to fargevelgere med 16 millioner verdier hver er ikke et valg, det er en oppgave, og den frie velgeren står fortsatt i Strek-panelet for den som vil noe eget.

**Rotårsaken til det kremgule arket var ikke feilfarging — skogen hentes ikke.** `canopyHeight.js` (CHM = DOM − DTM) ble slettet i v2.3.0 med begrunnelsen «Ga aldri synlig skog-nyanse», men sto oppført i CLAUDE.md som kjernefil helt til nå. All vegetasjon kommer fra OSM alene, og OSM er tynt i norsk utmark — samme diagnose `n50StiFetcher.js` selv åpner med for stier. I tillegg har ISOM omvendt vegetasjonslogikk av alle andre norske kart: `405` løpbar skog er HVIT og `401` åpen mark er GUL, så selv der skogen fantes rendret den nesten usynlig mot kremgult. Turkart-temaet snur dette med samme grep som vann-stacken bruker mot land: **bakgrunnen ER skog, og åpenhet males oppå.** Det flytter databyrden fra skogpolygoner over hele Norge til unntakene, og unntakene er nettopp det OSM dekker godt. Prisen er en bevisst kartografisk påstand — vi hevder skog der vi ikke vet bedre, slik papirkart alltid har gjort — og den står skrevet både i temaets `$comment` og i CLAUDE.md, sammen med hva som må skje den dagen en ekte arealdekke-kilde kommer inn.

Stiplingen er gjort themebar (`--iso-<kode>-dash`), fordi ISOM-spec-ens 0,36 mm er regnet for trykk i 1:10 000 og leses som heltrukket på skjerm; det samme gjelder casing-fargen, som ellers ville falt tilbake på Turkarts grønne bakgrunn og gjort stien usynlig. **Små bygg er ikke lenger alle det samme hvite kvadratet:** hytter og koier tegnes fylt (landemerke og mulig ly), garasjer og boder mindre og dempet, resten som før — klassifisert fra OSM-tagger vi allerede henter, og forklart i tegnforklaringen. Lag-knappene har fått `aria-pressed`, som både er riktig for skjermlesere og gir røyktesten en ærlig krok.

**Standarden for nye installasjoner er Turkart, ikke ISOM.** Et lagret temavalg vinner, så ingen våkner til et annet kart enn de la seg med.

**Myra er IKKE løst i denne PR-en, og det skal sies rett ut.** OSM-myr hentes og rendres nå tydelig (blå striper i Turkart), men det som mangler ved Tverken er N50 Arealdekke — og den baken kunne verken gjøres eller verifiseres herfra: Overpass, Geonorge og Miljødirektoratet er alle blokkert fra utviklings-sandkassen. Oppskriften ligger i `n50StiPakke.js`, og CLAUDE.md sier hva som må endres i Turkart-temaet den dagen kilden finnes.

Gater: 2 455 tester, `npm run royk` (ny sjekk som trykker seg gjennom kartstil-velgeren og verifiserer at BÅDE palett og lag flyttet seg, med opprydding i `finally` så en feilende sjekk koster én sjekk og ikke resten), `npm run navnediff` (`activePreset`/`applyPreset` kvittert ut som villet), `npm run mcp:protokoll` (14 verktøy — `juster_kart` og `styr_kartlag` har byttet `preset` mot `kartstil`) og `npm run boot:workers`.

---

## 2026-08-23 — v5.22.12: Retur fra bakgrunn, gul måne, og riktig symbol til riktig time

Fire ting etter kveldens feiljakt, og alle er meldt fra felt.

**3D sto frosset etter en tur i en annen app.** Var man i 3D-visningen og byttet
til en annen app i noen minutter, var visningen død ved retur — ingen zoom, ingen
panorering, og knappene gjorde ingenting. Eneste utvei var å lukke 3D og gå inn
igjen. Det er minst tre uavhengige årsaker, og de kan ikke skilles fra hverandre
herfra: `visibilitychange` kommer ikke alltid når Android har fryst siden (Chrome
sender `resume` i stedet), GL-contexten kan være tapt uten at
`webglcontextrestored` noen gang fires, og — den verste — et unntak i `onFrame`
hoppet over linja rett under, som er den som ber om neste frame. ÉN feil drepte
altså loopen for godt, og en tapt context eller en tekstur som forsvant i
bakgrunnen er nok til å kaste.

`engineLoop` ber nå ALLTID om neste frame (feilen logges én gang), lytter på
`visibilitychange`, `resume`, `pageshow` og `focus`, og — det som gjør det
robust — VERIFISERER oppvåkningen: kom det ingen frame innen 1,5 s med synlig
side, prøves én omstart, og hjelper ikke det heller, sier den fra via `onDead`.
Viseren bygger da motoren om, som er nøyaktig det brukeren ellers gjorde for hånd.
Fem nye tester dekker dette; den viktigste er at en frame som kaster koster én
frame og ikke økta.

**Sol midt på natta i værraden.** Symbolvarianten fulgte dag/natt-knappen i 3D,
med begrunnelsen «ser man en natthimmel, skal symbolet vise natt». Konsekvensen
var sol i raden klokka 00 så snart man sto i dagmodus. Raden er et VARSEL, ikke
en illustrasjon av himmelen man har valgt — og MET setter allerede varianten selv
i `symbol_code`, regnet ut for tidspunktet og stedet. Overstyringen er fjernet;
2D gjorde det riktig hele tiden.

**Månen var grå og forsvant.** METs måne er `#686e73` og laget for hvit
bakgrunn; værraden i Lende ligger på et halvgjennomsiktig felt oppå kartet, og
der var den nesten usynlig. Byggeskriptet bytter den nå til solas egne gulfarger
fra samme sett (`MAANE_FARGER`), med en gate som sier fra hvis MET endrer
paletten. Gråtonene finnes bare i de 21 natt- og polartwilight-ikonene, og bare i
himmellegemet — kontrollert mot hele settet. Det er vårt eneste avvik fra kildens
palett, og det står i toppen av den genererte fila.

**Nåle-diagnosen i Info-panelet er tatt ut.** Den ble lagt inn i v5.22.10 for å
måle i stedet for å gjette, den løste saken i v5.22.11, og da er den ferdig.
Lærdommen står i CLAUDE.md — sammen med regelen om at en instans som ikke skal
ses, ikke skal submitteres, og med hvordan man leser en farge ut av et
skjermbilde og slår den opp i paletten.

---
## 2026-08-23 — v5.22.11: Skjulte nåler sendes ikke til GPU-en i det hele tatt

Målingen fra v5.22.10 avgjorde saken, og den avgjorde den mot min egen hypotese.
Fra eierens telefon, med artefakten på skjermen:

```
34 vist / 693 parkert / 0 utelatt av 727
største hode 0.8 % av synsfeltet (tak 12 %)
```

Altså: hver matrise vi skrev var riktig — det største hodet dekket 0,8 % mot et
tak på 12 % — mens vi likevel sendte **693 instanser vi ikke skulle se** til
GPU-en hver frame og ba den klippe dem bort. Det er den eneste tingen som var
felles for alle tre rundene med feilsøking, og det var den vi ikke hadde rørt.

Formen på det parkerte har vandret, og begge variantene var inndata en
desktop-GPU forkaster stille mens en mobil-driver står fritt: først skala 0 —
en singulær matrise med alle 260 verteksene i kula i ett punkt — og etter
v5.22.9 kuler 200 km under bakken, altså langt utenfor guard-bandet en
tile-basert GPU regner med. Det den gjorde med dem var heldekkende, flimrende
flater i nålenes egne farger.

Nå ligger de tegnede instansene fremst i bufferet (`slots[k]` peker på nåla i
slot k), og `count` settes til antallet som faktisk vises. En instans som ikke
submitteres kan ingen driver tegne feil. Det er samtidig 20× mindre arbeid:
34 instanser i stedet for 727 — eller 79 i stedet for 218 på Vardåsen, målt.

To ting kompakteringen tvinger fram, og som begge er dekket av tester:
`instanceColor` følger SLOTEN og ikke nåla, så fargene skrives om når
declutteren bytter sammensetning (maks ~4,5 ganger i sekundet, ikke når kameraet
flytter seg) — ellers får en nål naboens farge. Og `InstancedMesh` cacher en
bounding sphere som three IKKE invaliderer når matrisene endres; den brukes av
raycast, så uten å nulle den ville et trykk kunne bomme på nåla som nettopp
flyttet inn i sloten. Den fella ble faktisk fanget av en eksisterende
pinLayer-test.

Info-panelets nåletall står igjen. Det var det som gjorde denne runden mulig, og
det koster ingenting å beholde.

---
## 2026-08-23 — v5.22.10: Instans-bufferet er dynamisk, og nålene kan måles

Tredje runde på de flimrende flatene i 3D. To ting er nå etablert som fakta og
ikke antakelser: feilen kommer KUN når knappenålene er på, og fargen er konstant
gjennom en økt — grå `#7f8c8d` på dette kartet, lilla `#8e44ad` og blå `#1d4ed8`
på to andre. At fargen er stabil per kart, og ikke tilhører den nåla kameraet er
nær, er det avgjørende sporet: det peker bort fra geometri og mot innholdet i
instans-bufferet.

Og der er det én ting som skiller seg ut. `instanceMatrix` skrives om HVER frame
— avstandsskalaen følger kameraet — mens bufferet lå på three sin standard
`StaticDrawUsage`. Det er en beskjed til driveren om at innholdet lastes opp én
gang; når vi likevel sender `bufferSubData` 60 ganger i sekundet, har driveren
lov til å skrive rett inn i minnet GPU-en fortsatt leser forrige frame fra i
stedet for å lage en ny kopi. Flere mobil-GPU-er gjør nettopp det. Utfallet er
revne matriser for enkeltinstanser — heldekkende, flimrende flater i nålas egen
farge, som aldri viser seg på desktop eller i SwiftShader. Begge nålefeltets
matrise-buffere er nå merket `DynamicDrawUsage`, som er den dokumenterte måten å
si at et buffer skrives ofte.

I tillegg skrives ikke matrisene om i det hele tatt når de ikke trenger det:
står kameraet stille (under 25 cm flyttet) og declutteren er uendret, hopper
`update` ut. Det fjerner selve vinduet der GPU-en kan lese et buffer vi skriver
i, for det tilfellet man faktisk står og ser på artefakten.

Om det ikke holder, skal neste runde ikke bli en ny gjetning. Feilen finnes bare
på eierens telefon, og feilsøkingen har gått i ring fordi de eneste
observasjonene har vært skjermbilder. Info-panelet i 3D viser nå målingen som
skiller de to mulighetene fra hverandre: hvor mange nåler som vises, er parkert
og er utelatt, hvilken nål som er STØRST på skjermen, og hvor stor andel av
synsfeltet det hodet dekker. Taket fra v5.22.8 er 12 %. Står det et tall over
det, er matrisene i bufferet ikke de vi skrev — og da er det ikke lenger en
hypotese. Står det under, er artefakten ikke et nålehode, og letingen flytter
seg.

---
## 2026-08-23 — v5.22.9: Parkerte nåler er ikke lenger nullflater

Oppfølging til v5.22.8. Vinkel-taket fjernet de heldekkende flatene, men det kom
nye skjermbilder fra felt: knivtynne, flimrende kiler med spissen langt oppe i
himmelen og kilden bortenfor horisonten — fortsatt i nålefargene (målt `#7f8c8d`,
altså `FREDET_KAT_COLOR.annet`), og fortsatt borte når nålene skrus av.

Endret karakter, samme kilde. Skjulte nåler ble parkert ved å sette skala 0 og la
dem stå på plassen sin, og det er en SINGULÆR matrise: alle 260 verteksene i kula
faller sammen i ett punkt. Declutteren slipper gjennom 120 nåler, så på et kart
med 272 POI-er skrev hver frame over 150 slike nullflater inn i instans-bufferet.
Desktop-GPU-er og SwiftShader forkaster dem stille — en mobil-GPU tegnet dem som
vilkårlige kiler. Det forklarer også et spor som ikke stemte tidligere: fargen på
båndet tilhørte flere ganger en nåletype man ikke så noe annet sted i bildet,
altså nettopp en PARKERT nål. Og det forklarer hvorfor v5.22.8 endret uttrykket
uten å fjerne det: taket gir skala 0 når kameraet står oppå en nål, så nære hoder
gikk fra å være heldekkende flater til å bli parkerte nullflater.

Parkerte nåler flyttes nå 200 km rett ned (`PARK_Y`) i full størrelse. Det er en
helt vanlig kule med en gyldig matrise, som havner utenfor far-planet på 60 km og
klippes bort etter spec. Indeksene står stille, som før — de brukes både av
raycast og av `instanceColor`. De to nålene som ikke er instansert (start/mål/via
og GPS-nåla) skrus av med `visible = false` i stedet, som er den riktige måten for
et vanlig Object3D.

I samme runde: nåler uten troverdig bakkepunkt parkeres og utelates helt, med en
`console.warn` som navngir dem. To kilder er realistiske — POI-lag som projiseres
med `wgs84ToSvg` (én WFS-post med byttet akserekkefølge er nok), og DEM-en, der en
fyllverdi som IKKE er lik `noData` (f.eks. 3,4e38) blir Infinity i det øyeblikket
den lagres i `bases`, som er en Float32Array. Kulturminne-dataene for både Drammen
og Vardåsen er sjekket og er rene (439 og 344 poster, ingen NaN, ingen byttede
akser), så dette er en gate og ikke en observert feil — men den koster ingenting,
og alternativet er at ÉN dårlig rad ødelegger bildet for alle de andre.

Merk hva som ikke kan verifiseres herfra: en Infinity-instans skrevet rett inn i
bufferet ga null utslag i SwiftShader, akkurat som forventet. Denne feilklassen
finnes bare på tile-baserte mobil-GPU-er, så testene håndhever INNDATA — at ingen
matrise noen gang er singulær eller ikke-endelig, uansett kameraposisjon og
declutter-tilstand — ikke bildet.

---

## 2026-08-23 — v5.22.8: Nålehodet som svelget hele skjermen

Rapportert fra felt: 3D-visningen viste flimrende, heldekkende bånd i rødt,
blått, lilla og grått som skiftet flere ganger i sekundet. Fargene var nøkkelen —
målt i skjermbildene var de eksakt `#8e44ad`, `#7f8c8d` og `#1d4ed8`, altså
`FREDET_KAT_COLOR.automatisk`, `.annet` og `POI_KIND_COLOR.nve` fra
`poiColors.js`. Ingen annet objekt i 3D-scenen har de fargene: en dump av hele
scenegrafen (37 objekter) fant dem bare i knappenålenes `instanceColor`. Og
båndene var ugjennomsiktige, helt flate og rette i kanten — altså ÉN primitiv
blåst opp i skjermrommet, ikke blending eller z-fighting.

Feilen: skalaen ble regnet fra nålas BAKKEPUNKT, men hodet sitter 60 m OVER det.
Flyr man i nålehøyde er foten 60 m unna — «hold naturlig størrelse, skala 1,
hode-radius 9 m» — mens hodet kan ligge én meter foran linsa. Da dekker det ene
hodet hele bildet i sin egen flate farge, og idet kameraet krysser kuleflata
forsvinner det helt (baksideflatene klippes bort). Det er flimringen: én nål av
og på i frame-tempo. Reprodusert i Chromium mot Vardåsen med ekte DEM — ett hode
fylte 100 % av bildet på 10 m avstand.

`pinScaleForCamera` erstatter `pinScaleAt` på alle fire kallstedene (nålefeltet,
declutter-boksen i pinLayer, start/mål/via-nålene og GPS-nåla) og legger et tak
på hodets VINKELSTØRRELSE, målt fra hodet og ikke foten. Taket må løses og ikke
gjettes: hodet står `HODE_LOFT·s` over bakken, så avstanden til hodet er en
funksjon av skalaen man leter etter, og ett gjett bommer med opptil 25 % fordi et
lavere hode kommer NÆRMERE et kamera som står under det. Andregradsligningen står
utledet i koden. Over ~75 m binder taket ikke i det hele tatt, så nålene ser ut
akkurat som før på all normal avstand; nærmere holder hodet konstant vinkel og
krymper i stedet for å vokse.

Merk at «etter dependabot-oppdateringene» var et rødt spor: `git diff
6d44bd4..HEAD -- src/ public/` viser at ingen 3D-kode er endret siden v5.22.3, og
`three` har stått på `^0.185.1` siden v5.8.0. Feilen har ligget der siden nålene
fikk avstandsoverdrivelse — den krever bare at kameraet kommer nær nok, og det
gjør frikameraet.

Testen som ville tatt den: `pinField.test.js` går nå over et rutenett av
kameraposisjoner (0–400 m i høyde og vannrett avstand) og krever at hodet aldri
dekker mer enn taket. Den gamle «nær kamera»-testen sto tilfeldigvis OPPÅ nåla,
der taket nå binder, og er flyttet ut til 600 m.

---
## 2026-08-23 — v5.22.7: vue-router 5

Major-oppgraderingen fra 4.6.4. API-flata vi bruker er liten og konvensjonell —
`createRouter`, `createWebHistory`, `useRouter`, `useRoute`, `RouterView`,
`push`/`replace`/`back`/`beforeEach`, `scrollBehavior` og funksjons-redirects — og
alt finnes uendret i 5. Ingen kodeendring var nødvendig.

Det som var verdt arbeidet er verifiseringen. `npm run royk` monterer ÉN rute og
sier ingenting om at `/about` lander på `/om`, at `/kart/nytt?lat=…` beholder
query-en, eller at boot-hooken som gjenopptar forrige kart fortsatt returnerer en
gyldig location. Ny `npm run royk:ruter` går gjennom alle ni ruter og redirects
pluss boot-gjenopptaket i Chromium, og sjekker BÅDE slutt-URL og at det faktisk
står noe i DOM-en — en død redirect gir ellers en URL som ser riktig ut over en
blank side. Den er kjørt grønn på BEGGE versjoner, så den måler ruteren og ikke
tilfeldigheter, og verifisert rød ved å fjerne `/about`-redirecten.

Første utgave av testen rapporterte at `/kart → /` var brutt i vue-router 5. Det
var feil: et tidligere besøk på `/rute` i samme løkke fikk GravelPlannerView til
å skrive `lende-last-mode`, og boot-hooken sendte da `/` videre til `/rute` — helt
riktig app-atferd. Testen nullstiller nå lagret state før hver navigasjon.
## 2026-08-23 — v5.22.6: @napi-rs/canvas 1.0 — og et ikon som forsvant stille

Major-bumpen (0.1.100 → 1.0.7) avdekket at 1.0 ikke løser `href` på `<use>`, bare
den gamle `xlink:href`-formen. Ikonet vårt brukte `<defs>` + `<use href="#blob">`
for de fire høydekurvene, så alle fire forsvant fra de genererte PWA-ikonene —
igjen sto bakgrunnen og midtprikken. Scriptet skrev fire glade «Wrote …»-linjer
og returnerte 0. PNG-er er binære i git-diffen, så ingenting så det; det ble bare
oppdaget fordi filene krympet fra 31 til 3 kB og tallet var for merkelig å la
ligge.

Path-en er nå gjentatt fire ganger framfor `<use>`. Det er mindre pent, men det
avhenger ikke av at en renderer støtter `<use>` i det hele tatt — og begrunnelsen
står i SVG-en, så den ikke blir «ryddet» tilbake. `gen-icons.mjs` teller nå gule
piksler og feiler under 3 % av flaten: et riktig ikon ligger på ~8 %, en
bare-prikken-variant på ~0,2 %. Verifisert i begge retninger.

---

## 2026-08-23 — v5.22.5: Siste to sårbarhetene i MCP-Workeren

`fast-uri` 3.1.4 → 3.1.6 og `hono` 4.12.32 → 4.13.3, begge transitive via
MCP-SDK-en, begge i den deployede Workerens runtime-tre. Lockfile-alene, ingen
versjonsrange rørt. Workeren er nå på null kjente sårbarheter, og hele treet —
app, MCP-Worker, proxy, ai-worker — er rent.

Verdt å merke seg hvorfor dette nå var trivielt: i v5.22.2 ble Workerens
`npm audit fix` bevisst utsatt fordi den dro inn `miniflare` 5.x-alpha og fjernet
`@cloudflare/workers-types`. Begge var symptomer på wrangler-versjonen, ikke på
fiksen. Da v5.22.4 tok wrangler til 4.125 — som har miniflare 5-alpha som sin
EGEN avhengighet — forsvant hele konflikten, og `audit fix` gjør nå to rene
lockfile-bumps. Lærdommen er at «utsett fiksen» var riktig avgjørelse av feil
grunn: den skulle vært utsatt til wrangler var oppdatert, ikke fordi fiksen var
uansvarlig.

---

## 2026-08-23 — v5.22.4: De tre grupperte Dependabot-oppdateringene

Første runde fra vedlikeholdsrutinen i v5.22.2. Tre grupperte Dependabot-PR-er
(#301, #302, #304) tatt inn som én endring på fersk master, med versjons-bump,
framfor tre merger uten. Grunnen er `CACHE_VERSION` i `public/sw.js`: vite og vue
endrer bunten, og en dependency-merge uten bump ville latt mobil-klienten sitte
på gamle assets. Dependabot bumper ikke appens egen versjon.

Innholdet: sju fontpakker til 5.3.0, MCP-SDK-en til 1.30, vue 3.5.41,
vite 8.2.2, vitest 4.1.11, tailwind 4.3.3; wrangler til 4.125 i MCP-Workeren; og
actions/checkout, setup-node og upload-artifact fra v4 til v7 i alle tolv
workflows — det siste rydder også Node 20-deprecation-advarselen som lå i hver
CI-logg.

To ting verdt å notere. Wrangler 4.125 drar inn `miniflare` 5.x-**alpha** som sin
egen avhengighet, så den var ikke til å unngå ved å avstå fra `npm audit fix` —
den kommer med bumpen. Både `boot:workers` og `mcp:protokoll` er grønne på den,
som er den eneste målingen som betyr noe her. Og Dependabot re-serialiserer
`package.json`, som ville escapet æ/ø/å i MCP-Workerens beskrivelse til
`\u00f8` — én grunn til at det er verdt å ta oppdateringene inn selv framfor å
merge robotens gren rått.

Actions-bumpen avdekket dessuten et latent kappløp: `build-redlist` og
`build-nasjonalparker` trigger begge på push når sin egen workflow-fil endres, og
en actions-oppdatering rører alltid BEGGE. De pusher til samme gren, og den som
tapte fikk «non-fast-forward» og feilet — uten at noe var galt med dataene. Begge
har nå en push-retry som tar vare på artefakten, flytter til den nye tippen og
legger den på igjen. Ikke rebase: `actions/checkout` gir en grunn klone, og en
rebase over shallow-grensa er upålitelig. Kappløpet er simulert lokalt med to
grunne kloner, og begge datasett overlever det — og bekreftet i CI på selve
PR-en, der redlist-jobben tapte kappløpet igjen og denne gangen kom seg gjennom
på andre forsøk.

---

## 2026-08-23 — v5.22.3: agents 0.21 i MCP-Workeren, og en gate som ser verktøyene

De to siste sårbarhetsfunnene i den deployede MCP-Workeren er lukket. `agents`
0.21 krever `zod` ^4 og MCP-SDK-en eksakt 1.30, så tre biblioteker gikk samtidig
— og den nestede sdk 1.23 inne i `agents`, som var den som faktisk bar
cross-client-lekkasjen, er borte. `createMcpHandler` finnes fortsatt, men tar nå
både en SDK v1-server (legacy, sessionful) og en SDK v2-fabrikk (stateless), og
v1-grenen er deprecated. Vi kaller derfor `createLegacyMcpHandler` eksplisitt:
samme atferd som overlast-oppløsningen ville valgt, men det står skrevet.
Migrering til v2-fabrikken rører hvordan hvert verktøy registreres og får sin
egen jobb.

Selve oppgraderingen er liten. Det som var verdt arbeidet er gaten:
`npm run mcp:protokoll` starter Workeren i workerd og kjører MCP-protokollen —
initialize, tools/list, tools/call med både gyldige og ugyldige argumenter.
`worker-boot` beviser bare at runtimen svarer på /health; verktøyenes skjemaer
serialiseres først i tools/list, så en Worker kan starte fint og likevel levere
verktøy ingen klient kan bruke. Den deployede røyktesten dekket dette, men først
etter merge — samme blindsone som ga atten røde deploys fra v5.0.16. Gaten er
verifisert i begge retninger: den er grønn på riktig kode og rød på en ødelagt
handler-import.

Underveis: `npm run vedlikehold` meldte «3 major» der det var 2, fordi
`npm outdated` utelater `current` for pakker som ikke er installert i katalogen —
og i CI er de ikke det for Workerne. De rapporteres nå som «ikke installert her»
framfor å bli gjettet på.

---

## 2026-08-23 — v5.22.2: Vedlikehold av avhengigheter, satt i system

Ingen funksjonsendring. Prosjektet hadde tolv workflows og ingen av dem så på
avhengigheter: ingen Dependabot, ingen Renovate, ingen `npm audit`. Nå finnes
`npm run vedlikehold`, som kjører audit + outdated i alle fire katalogene og
sorterer funnene etter FLATE framfor alvorsgrad — nettleser-bunten først, så det
som er deployet, så dev-bare. Det skillet er poenget: et `npm audit` fra rota
svarer på et annet spørsmål enn man tror, for de tre Workerne har hver sin
`package.json` og kan ha andre versjoner av samme pakke. Dependabot kjører
ukentlig over de fire katalogene pluss GitHub Actions, med patch/minor gruppert
og major alene. CI fikk to steg: rapporten, som aldri feiler, og
`npm audit --omit=dev --audit-level=high`, som feiler — det er kode vi sender til
nettleseren. Underveis ble alle sju sårbarhetsfunnene i rot-treet lukket
lockfile-alene (dompurify, postcss, nanoid, hono, fast-uri, ip-address,
@hono/node-server), og en ubrukt `ai`-avhengighet fjernet fra MCP-Workeren. De to
som står igjen krever `agents` 0.21, et API-brudd som får sin egen PR.

---

## 2026-08-23 — v5.22.1: Lyn inne i skya, skygger på bakken, og vind man ser

Fem etterslep fra værhimmelen, og ett av dem var en ren feil. Vinden var
DEMPET der den skulle vært forsterket: 2 m/s og 18 m/s flyttet skyene 1,9 %
mot 7,1 % av synsfeltet på ti sekunder, altså en ratio som fantes men som
ingen kunne se. Faktoren er nå snudd, og forskjellen er 4,2 % mot 25,8 %.
Tåke var heller ikke tåke — den la bare på skyer og så ut som overskyet;
`siktFaktor` skalerer nå dis-avstandene, så tåke er redusert sikt slik det
skal være. Regn og sludd faller som streker (`LineSegments`) som legger seg
etter vindretningen, mens snø fortsatt er runde punkt. Torden fikk en
sikk-sakk-strek under skya, og — etter eierens ønske om at Tor skal få vise
vreden sin — et LYSGLIMT INNE I skya: puff-shaderen har et kjernevektet,
additivt ledd som lar fargen gå forbi hvitt, så det blømmer framfor å bli lys
grått. Kurven er to topper, en forglimt og et hovedslag. Til sist kaster
skyene nå skygge på terrenget, analytisk (`skyskygge.js`) siden terrenget
ikke har noen lyssetting å modulere — sol-retningen tas fra skyene, som igjen
er rettet til å stemme med relieffet i karttekstur (nordvest, 45°). Den var
speilvendt før.

---

# Endringslogg

## 2026-08-23 — v5.22.0: Skyer med volum

Skyene i 3D er ikke lenger flate plater. Hver sky er en klynge av 13 puffer med
hver sin posisjon i rommet, og hver puff skyggelegges som en kule — normalen
regnes ut av firkantens egne koordinater, og sol-retningen oversettes til
view-space hver frame så lyset står stille i verden når kameraet dreier.

Det løser tre ting ingen teksturendring kunne: toppen buler i stedet for å være
flat, silhuetten endrer seg når man flyr rundt, og puffene passerer forbi én for
én når man flyr inn i en sky. Kostnaden er uendret — én draw call per sky, fjorten
totalt, som sprites hadde.

Grunnen til at det tok så lang tid å komme hit er verdt å skrive ned. Eieren meldte
at skyene så «kuttet» ut og var flate i toppen, og det ble forsøkt rettet åtte
ganger i teksturen: radius-klipping, høyere lerret, alfa-vignett, `fog: false`,
materiale per sprite, `alphaTest`, større skyfelt, nær-kamera-demping. Alle var
feil sted å lete. En GPU-måling fra eierens egen telefon frikjente hele
teksturveien — sRGB, mipmap-generering, NPOT, tømt kildelerret og ufullstendig
tekstur var alle rene. Da sto billboardet selv igjen som eneste forklaring, og det
var eieren som satte ord på det: en `THREE.Sprite` er en flat plate som alltid
vender mot betrakteren, så toppen er flat uansett hva teksturen inneholder.

De fire tallene som styrer uttrykket (`radiusFaktor`, `kantMyk`, `tetthet`,
`lysKontrast`) står samlet i toppen av `buildPuffClouds`, fordi de er smak og ikke
mekanikk. Tre innstillinger ble rendret fra fire kameravinkler og lagt fram til
valg framfor at én ble gjettet fram. `puffSkyer.test.js` håndhever det som ikke er
smak: utstrekning i alle tre akser — testen feiler med «klyngen er en plate» hvis
dybden forsvinner — og at puffene overlapper nok til at man ser skya og ikke kulene.

Sprite-skyene og skyteksturen er fjernet fra `skyDome.js`, som nå bare eier
himmelkuppelen, natthimmelen, nedbøren og disen. Værmodus virker som før:
`setVaer` justerer antall synlige skyer, farge, tetthet og driftretning, og
`setVaer(null)` gir bit-identisk utgangstilstand.

Utvikler-fanen har fått **Vær-demo i 3D**: en runde gjennom tolv værtyper, 10 s
hver, med «forrige/neste» og navnet synlig. Den finnes fordi flere av uttrykkene
er ren BEVEGELSE og ikke kan vurderes på et stillbilde — vinden er bare
driftretning og fart, lyn-blinket varer 0,16 s, og nedbøren faller. Det var
nettopp den blindsonen som gjorde at sky-arbeidet gikk i ring: uttrykk ble endret
og vurdert på skjermbilder, én runde av gangen.

Rekkefølgen i runden er en del av verktøyet og ikke tilfeldig: skydekket trappes
opp først, så nedbør i økende styrke, torden rett etter regnet den skal skille seg
fra, og til slutt vind som TO steg med samme skydekke og ulik fart — den eneste
måten å se en egenskap som ikke har noe eget utseende. `vaerDemo.test.js`
håndhever den rekkefølgen, så den ikke blir «ryddet» alfabetisk i god tro.

---

## 2026-08-23 — v5.21.4: Skyene rullet tilbake — jeg gjorde dem verre

Eieren meldte at skyene i 3D så «kuttet» ut. Over tre runder ble det gjort åtte
endringer i `skyDome.js` for å rette det: klipping av blob-radier, et høyere
lerret, en alfa-vignett, `fog: false`, materiale pr sprite, `alphaTest`, større
skyfelt og nær-kamera-demping. Resultatet var harde hvite firkanter — klart
dårligere enn utgangspunktet. Alt er nå rullet tilbake til koden fra før
v5.20.2. Den eneste tilføyelsen som står er `setVaer`, som værmodus trenger, og
den rører bare synlighet, farge, opasitet og driftretning. Verifisert at
`setVaer(null)` gir bit-identisk utgangstilstand: tre delte materialer,
opasitet 0,85, `alphaTest: 0`, `fog: true`, tekstur 256 × 128.

Grunnen til at det gikk galt er verdt å skrive ned, for den handler ikke om
skyer. Artefakten finnes bare på eierens telefon — aldri på skrivebordet, aldri i
CI. Hver runde var derfor et gjett, sendt ut for felttesting, og gjettene
akkumulerte. Den ene runden som faktisk MÅLTE noe (tekstur-alfa langs alle
kanter, rendret enkeltsprite på fire avstander, mipmap av/på) avkreftet tre
hypoteser og fant en ekte regresjon jeg selv hadde innført — et lerret på 256 ×
160, som ikke er en toerpotens — men fikset ikke det brukeren så.

Regelen står nå i CLAUDE.md: en visuell feil som bare finnes på én enhet kan
ikke rettes ved å endre kode og spørre om det ble bedre. Skal dette tas opp
igjen, må det starte med en måling fra enheten — en WebGL-capability-dump
(webgl1 vs webgl2, NPOT-håndtering, maks tekstur) og gjerne en `readPixels`-prøve
— ikke med en ny kodeendring.

`skyDome.test.js` er fjernet sammen med koden den vernet.

---

## 2026-08-23 — v5.21.3: Skyene ble kuttet av en toerpotens jeg selv brøt

v5.20.2 skulle rette at skyene ble klippet, og rettet en ekte feil — men innførte
en ny. For å gi blobbene luft ble lerretet 256 × **160**, og 160 er ikke en
toerpotens. På WebGL1, som en del Android-webviews fortsatt gir, resampler
three.js NPOT-teksturer til toerpotens og genererer mipmaps på resultatet, og det
kan smøre alfa ut til kanten. Da males HELE sprite-quaden som et blekt rektangel
i himmelen — nøyaktig det eieren fortsatte å se etter «fiksen». Feilen var ikke
synlig på skrivebordet, bare på telefon.

Lerretet er tilbake på 256 × 128, som også gir skyene de opprinnelige
proporsjonene igjen (sprite-høyden avledes av tekstur-sideforholdet). Luften
blobbene trengte kommer fra radius-klippingen i `skyDotter`, ikke fra et høyere
lerret — den delen av v5.20.2 var riktig og står.

I tillegg har skymaterialene fått `alphaTest: 0.02`. Det er ikke finpuss:
symptomet var en LAV, JEVN alfa over hele quaden, og den kan komme av
mip-gjennomsnitt, driver-resampling eller presisjon. Vi kan ikke vite hvilken på
en telefon vi ikke har, så terskelen treffer symptomklassen framfor årsaken. Målt
er største pikselsprang i skykanten 7 av 255 — formen er uendret.

Diagnosen ble gjort med målinger og ikke med øyet, etter at forrige runde bommet:
tekstur-alfa langs alle fire kanter (0 på alle tre seeds), en rendret enkeltsprite
på svart bakgrunn på fire avstander (myk profil, 0 ved quad-kanten), og en
mipmap-av-sammenligning som avkreftet mipmapping. Rektangelet i skjermbildet ble
målt opp: skarp vannrett toppkant, nær-loddrett venstrekant, og med
sprite-sideforholdet 0,4375 stemte høyden 285 px mot en full quad-bredde på
651 px — altså en quad som gikk utenfor skjermkanten.

Testen som ville fanget det står nå der: begge tekstur-målene må være
toerpotenser, og lerretet må være romslig nok til at dottene ikke klippes ned til
ingenting (så kravet ikke «løses» med 256 × 16). Testene leser målene fra koden i
stedet for å gjenta dem — den hardkodede 160-en i forrige test ville ellers målt
et lerret som ikke fantes.

---

## 2026-08-23 — v5.21.2: Vind pr time i 3D, og vinden er til å finne i infopanelet

Værsymbolraden i 3D viser nå vindstyrke for hver time, ved siden av temperaturen
framfor under den. Plasseringen er et bevisst valg: raden ligger over kartet, og
en femte stablet linje ville kostet kartflate, mens bredde bare koster litt
rulling. Høyden er derfor uendret. Vinden vises ALLTID når MET har tallet — i
motsetning til nedbøren, som bare vises når det finnes nedbør. Forskjellen er
tilsiktet: 0 mm er ingen informasjon, mens 0–2 m/s er nettopp det turgåeren vil
vite. En liten pil peker dit vinden går; mangler MET retningen, står det et
nøytralt ≈ i stedet, for «8° 8» er to tall uten enhet og leses ikke som vind.

I infopanelet har vinden fått sin EGEN merkede rad. Den fantes fra v5.21.0, men
sto dempet bak et «·» på vær-linja sammen med nedbøren, og var i praksis ikke til
å finne — eieren testet i felt og så den ikke. Nå har den samme form som
Vannstand og Vanntemp: merkelapp til venstre, verdi i full styrke, og
himmelretningen vinden kommer fra skrevet ut («fra sør-sørvest») siden «210°»
ikke er noe man leser i farten. Gradene ligger i title for den som vil ha tallet.

Under panseret er én dublett fjernet før den fikk gjøre skade: snuingen fra METs
`wind_from_direction` (retningen vinden KOMMER FRA) til retningen den GÅR fantes
nå i to kopier — skydriften i `vaerHimmel.vindVektor` og den nye vindpila. Hadde
noen rettet fortegnet i den ene, ville pila pekt motsatt vei av skyene på samme
skjerm. Regnestykket bor nå i `vindMotGrader` i `vaerFetcher.js`, brukt av begge
og enhetstestet — inkludert grader utenfor 0–360, som ville rotert pila feil vei
uten å se galt ut i koden.

Himmelretningene er `bearingToCompass` fra `mapContext.js`, den samme tabellen
«Fra deg»-raden bruker, så nord-nordøst heter det samme begge steder.

Røyktesten fikk samtidig et TAK PR SJEKK (120 s, overstyrbart pr sjekk). Det er
en FORHOLDSREGEL, ikke en feilretting: ingen sjekk har hengt. Grunnen til at den
kom med nå er at `page.evaluate` er det eneste Playwright-kallet i skriptet uten
egen timeout — alle `waitForFunction` og `click` har tak — så er sidas hovedtråd
travel kan et evaluate-kall i prinsippet vente i det uendelige. En sjekk som
HENGER er verre enn en som feiler: den blokkerer jobben til GitHub dreper den
etter timer, uten logg og uten skjermbilde, og dermed hver framtidige PR. Taket
gjør et slikt tilfelle til en lesbar feil med skjermbildet ved siden av.

Fire-stegs-sjekken venter dessuten på at 3D-motorens tekstur-skjerping til 4096²
er ferdig («Skjerper kartbildet …») før den trykker. Passet starter rett ETTER at
knappene dukker opp, og rasteriseringen blokkerer hovedtråden i sekunder på en
runner uten GPU — å klikke inn i det vinduet er nettopp der et evaluate-kall
kunne blitt stående.

---

## 2026-08-23 — v5.21.1: Vær i 3D — fire steg på sol/måne, og en himmel som følger varselet

Sol/måne-knappen i 3D bærer nå fire tilstander i stedet for to: dag, dag med vær,
natt, natt med vær. Brukeren velger selv om værsymbolene vises, og i hvilken
lysmodus. En egen vær-knapp ble vurdert og forkastet — topprada har allerede
fem-seks knapper, og kommentaren over den forteller hva som skjedde sist den
vokste. Vær-valget huskes mellom øktene; dag/natt gjør det bevisst ikke, for den
skal fortsette å følge lys/mørk-valget i kartet slik den alltid har gjort.

Med været på legger en tynn symbolrad seg på en egen linje under Info-raden:
timene framover for arkets senterpunkt, med klokketime, symbol, temperatur og
nedbør når det er noen. Symbolvarianten følger MODUSEN og ikke klokka — står du i
natthimmelen, viser symbolet natt. Raden skjules under en gående tur, der HUD-en
og kryssvalgene alt konkurrerer om plassen. Varselet hentes én gang per ark, for
senterpunktet; kameraet kan fly hvor det vil uten å koste MET et kall.

Himmelen speiler nå været. Klarvær gir nesten skyfri himmel, overskyet fyller
den, og nedbør gjør skyene mørkere og tyngre. Skyene drifter dit vinden faktisk
går — METs `wind_from_direction` er retningen vinden KOMMER fra, så vektoren
snus, og farten er dempet så et 5 km ark ikke ser ut som en tidsforkortet film.
Nedbør er ett `Points`-objekt med regn, sludd eller snø, og torden er et kort løft
av dis- og bakgrunnsfargen — ingen geometri, ingen lyskilde, rate-begrenset og av
ved `prefers-reduced-motion`. Et lyn som blinker uventet over et kart man leser er
en tilgjengelighetssak, ikke en effekt.

Alt dette er bygget som en OPSJON på skyene som alt fantes, ikke som et lag ved
siden av: `setVaer(null)` gir nøyaktig standard-himmelen igjen. Oversettelsen fra
symbolkode til «skypreg» bor i en ren, enhetstestet fil, fordi det er der feilen
kan bo — rekkefølgen på reglene bestemmer hvilken værfamilie som vinner, og en
regel plassert for høyt stjeler treff fra dem under. Takene på opasitet og
partikkeltall er lesbarhet og ikke smak: 3D-visningen har ingen adaptiv
kvalitets-nedtrapping å skru ned senere.

To ting fanget av tester underveis: `driftFart` blandet UKJENT vind med STILLE
vind, så en måling på 0 m/s ga samme drift som ingen måling i det hele tatt. Og
`setVaerModus(_natt, vaer)` hadde en parameter som skygget for `vaer`-ref-en —
rettet før den fikk bite.

Røyktesten har fått en sjekk som trykker knappen gjennom hele runden og krever at
syklusen er LUKKET: fire trykk skal føre tilbake dit den startet, uansett hvilket
steg den sto på. Den leser tilstanden framfor å anta den, siden valget huskes.
Mangler kartet høydedata, melder sjekken fra og hopper — som 3D-sjekken over den.

---

## 2026-08-23 — v5.21.0: Ekte værvarsel fra MET Norway

Langtrykk på kartet gir nå en værlinje i infopanelet: symbol, temperatur, vind og
nedbør for punktet, fra METs Locationforecast 2.0. Symbolene er METs egne
(github.com/metno/weathericons — de samme man ser på yr.no), og de norske
værnavnene er hentet fra METs `legend.csv` framfor oversatt av oss.

Kallet går gjennom `lende-proxy`, ikke rett fra nettleseren, og det er ikke
valgfritt: MET krever en identifiserende `User-Agent` med kontaktinfo og svarer
403 Forbidden på en generisk eller manglende en — mens `User-Agent` er en forbudt
header i nettleserens `fetch()`. Et direkte klient-kall kan altså ikke oppfylle
METs vilkår, uansett hvor snill CORS-en deres er. Workeren setter headeren, runder
`lat`/`lon` til METs maks 4 desimaler (flere ødelegger cachingen deres og vil
etter hvert gi 400), og cacher i inntil 30 minutter — kortere hvis METs eget
`Expires` sier så. Bonusen er at tjue turgåere på samme fjell koster MET ett kall.

Klienten slår opp i IndexedDB-cachen først, på et ~100 m rutenett. Det ER
debouncingen: to trykk i samme skogholt innen halvtimen går ikke på nettet, og
oppslaget henger på langtrykk-punktet framfor på panorering. `ttlForKey` fikk en
`vaer1:`-gren FØRST i rekka — uten den ville nøkkelen falt gjennom til
kulturminne-TTL-en på 30 dager, og en 30 dager gammel værmelding er ikke en
degradering, den er en løgn.

Værvarsel pakkes med vilje IKKE i offline-fila. Importen setter fersk TTL på hver
rad, så en prognose fra en fil som har ligget en måned i en chat ville blitt vist
som om den gjaldt nå. Begrunnelsen står i CLAUDE.md, slik at det ikke blir
«rettet» som en glemt kilde.

To ting fanget av tester underveis: en manglende `lat` ville blitt et varsel for
0,0000 / 0,0000 (Guineabukta), fordi `Number(null)` er 0 og ikke NaN — proxyen
svarer nå 400. Og METs egne symbolkoder har understrek inni seg
(`lightssleetshowersandthunder_day`, med METs kjente skrivefeil de har valgt å
beholde), så variant-splittingen måtte skje på siste understrek og bare på en
kjent variant — en naiv split ville gitt feil ikon for hele torden-familien.

Ikonsettet (83 filer, 26 kB gzip) lastes som et eget chunk først når et symbol
skal tegnes. Statisk import kostet 36 kB gzip for alle brukere, også de som aldri
åpner vær. Ikonene tegnes som `<img src="data:…">` og ikke inline, fordi METs
SVG-er definerer `<symbol id="sun">` og gradienter med globale id-er — to
inlinede ikoner i samme dokument ville overskrevet hverandres farger.

---

## 2026-08-23 — v5.20.2: Skyene i 3D var klippet av lerret-kanten

Skyene i 3D-visningen hadde knivrette kanter og leste som lyse firkanter i
himmelen framfor myke dotter. Årsaken var en tegnefeil som hadde ligget siden
skyene ble laget: `cloudTexture()` tegnet radielle gradienter på et 256 × 128
lerret, men målte radiene mot BREDDEN. En dott på y = 47 med r = 54 stakk 7 px
over toppkanten, `fillRect` klippet den, og det sto igjen ~10 % alfa i øverste
teksel-rad — som med ClampToEdge-wrapping males som en rett strek tvers over
billboardet. Bare seed 29 brakk ordentlig, og siden materialene fordeles med
`i % 3` var det bare hver tredje sky, noe som gjorde feilen lett å tvile på.
Radien klippes nå mot avstanden til nærmeste kant (en dott nær kanten blir
mindre, aldri kuttet), lerretet er 256 × 160, og en elliptisk alfa-maske tvinger
alfa til null langs alle fire kanter uansett hva fordelingen gir seinere.
Plasseringen er skilt ut som `skyDotter()` og enhetstestet mot alle tre seedene,
så feilklassen ikke kan komme tilbake med en ny seed.

To feil ved siden av, funnet i samme kode: skymaterialene manglet `fog: false`,
så de fjerneste skyene ble malt i flat tåkefarge mot en blå senit — nøyaktig
samme feil som ble rettet for stjernene og månen i v5.3.0, der begrunnelsen
allerede sto i koden rett over. Og skyfeltet var bare 1,6 × arket, mens
åpningsposen legger kameraet omtrent 0,63 × span meter opp: sett ovenfra-og-ned
sluttet spredningen av billboards midt i bildet. Feltet er nå 2,6 × og
resirkulerer langs begge akser, klart for vinddrevet drift. Skyene demper seg
dessuten selv når de kommer nærmere kameraet enn sin egen bredde — ett billboard
på nært hold la et hvitt vask over kartet.

---

## 2026-08-21 — v5.20.1: Importen sier hva som er galt når fila ligger i skyen

Første ekte forsøk på å importere en delt kartfil på mobil ga «A requested file
or directory could not be found at the time an operation was processed» — i lys
grå 11 px nederst på skjermen. Det er nettleserens egen engelske DOMException, og
den forteller verken hva som skjedde eller hva man skal gjøre. Årsaken er at
Filer-appen VISER en fil som bare ligger i iCloud eller Google Drive og ikke er
lastet ned; nettleseren finner ingenting å lese. Nå oversettes de tre lesefeilene
(`NotFoundError`, `NotReadableError`, `SecurityError`) til norsk med handlingen
brukeren mangler — «Ligger den i iCloud eller Google Drive? Åpne Filer-appen,
last den ned til telefonen, og prøv igjen» — og meldingen står i en egen rød boks
i samme skriftstørrelse som resten av lista i stedet for å hviske i kanten.
Importer-knappen ble litt større samtidig. Originalfeilen følger med som `cause`
og logges, så feilsøking ikke mister noe.

---

## 2026-08-21 — v5.20.0: Del hele kartet som fil — turkameraten trenger ikke dekning

Dagens «Del kart» sender en LENKE med oppskriften — utsnitt, ekvidistanse og
aspekt — og mottakeren bygger sin egen kopi mot Kartverket, Overpass, N50, NVE og
Sjøkart. Det er lett og riktig når begge har nett, og helt ubrukelig på fjellet.
Denne versjonen legger til den andre veien: «Del som offline-fil» i Eksport-fanen
pakker HELE kartet — den ferdige SVG-en, høyderutenettet, kulturminnene
(både brukerminner og de fredede, med detaljtekst) og NVE-vannmålestasjonene med
siste måling — i én gzip-et `.lendekart`-fil. Fila går rett i delings-arket, så
den kan sendes med AirDrop, Nearby Share, Bluetooth eller minnepinne uten et
eneste nettverkskall. Mottakeren trykker «Importer delt kart (fil)» på forsiden
og får kartet i sin egen liste; er appen installert, kan de også bare trykke på
fila i Filer-appen. Trikset som gjør datalagene levende offline er at de allerede
sjekker cachen før nettet — så eksporten fyller cachen mens den har dekning, tar
radene med i fila, og importen skriver dem inn igjen med fersk levetid. Lag-koden
merker ingenting. Nye NVE-stasjoner fikk samtidig varig cache (de lå bare i
sesjonsminnet), og bbox-utregningen som lagene og pakkingen MÅ være enige om ble
samlet ett sted (`utm.js`) i stedet for tre kopier. Det som fortsatt krever nett,
og som står i knappeteksten: punkt-oppslag ved langtrykk (verneområde, naturtype,
arter, Wikipedia), ruteplanlegging og stedssøk.

---

## 2026-08-15 — v5.19.11: Auto-kart sier ikke lenger at arket er firkantet når det ikke er det

Kvitteringen etter en automatisk utfylling leste hvilken FASE løkka var i, ikke
hva arket faktisk ble. Var siste flis av typen «firkant», sto det «Arket er
firkantet» — også når utfyllingen ga seg halvveis. Og den gir seg på fire andre
måter enn å bli ferdig: økt-taket på tolv fliser, tapt nett, en flis som feilet,
og runde-vakta. Verre var dødpunktet etterpå: banneret «Gjør arket firkantet»
var skjult så lenge auto-bryteren sto på, så brukeren satt igjen med et synlig
ujevnt ark, ingen knapp, og en melding som påsto det motsatte. Nå teller
`fyllUtArket` opp på nytt når den er ferdig og lagrer hva som står igjen
(`firkantRest`) og hvorfor (`firkantStopp`). Chipen bruker tallet — «Auto-pause
· 3 fliser igjen», «Uten nett · 1 flis igjen» — og banneret kommer tilbake så
snart automatikken har gitt opp, så veien videre finnes igjen.

---

## 2026-08-15 — v5.19.10: Måleverktøyet viser høydeforskjell mellom første og siste punkt

Måler du en strekning på kartet, sa den grønne readout-en bare hvor langt det
var — ikke om det gikk oppover. Stifinneren og ruteplanleggeren har vist høyde
A, høyde B og differansen lenge; måling manglet det samme tallet. Nå sampler
`useMaaling` DEM-en i første og siste målepunkt (samme svg-meter-rom som
punktene ligger i, samme `sampleElevation` som `stiElevationDiffM` bruker) og
legger `eleA`, `eleB` og `eleDiffM` inn i `measureStats`. Både den grønne boksen
på kartet og Måling-fanen i drawer-en viser dem. Målingen starter en lazy
DEM-henting, så tallene dukker opp når høydedataene lander; mangler kartet DEM
— eller faller et punkt på noData — står linja bare ikke der, og distanse og
areal er uendret.

---

## 2026-08-15 — v5.19.9: Lende-chatten ser hele arket, ikke bare den nærmeste ringen

Chatten svarte «Jeg fant ingen treff på Stormoen i dette kartet» på et navn
søkefeltet listet i samme øyeblikk, med merkelappen «i naboflis». Verktøyet
`sok_i_kartet` SØKTE i nabofliser — det var rekkevidden som var feil.
`mosaikkFliser` tok bare kart hvis WGS84-bbox lå innen 0,3 km av den aktive
flisa, altså bare fliser som RØRER den. Kartflaten (`useGhostTiles`) modellerer
tre flis-bredder ut, opptil tolv fliser. Med 8 km-fliser ligger flis nummer to
nordover 8,00 km unna — 27 ganger utenfor terskelen — så den sto på skjermen,
var søkbar i søkefeltet, og fantes ikke for chatten. Nå bruker chatten samme
regel som mosaikken: `utmBbox` fra den lette meta-projeksjonen,
gitter-kompatibilitet, radius tre fliser, tak på tolv naboer, sortert nærmest
først så et tidlig treff slipper å laste resten. Det siler samtidig bort
overlappende kart som IKKE er fliser i samme ark — den gamle bbox-regelen slapp
dem inn og lot dem spise plasser i nabolista. Eldre lagrede kart uten `utmBbox`
faller tilbake til den gamle regelen og legges bakerst. Endringen gjelder alle
fire verktøyene som spør om mosaikken: `sok_i_kartet`, `merk_i_kartet`,
`foreslaa_tur` og `foreslaa_rundtur`.

---

## 2026-08-15 — v5.19.8: Kartbildet i 3D sluttet å skli, og ruta gikk i land igjen

En rute fra Stormoen til Skimten så ut til å gå midt ute i Drammenselva i
3D-visningen, mens den lå pent på sørsiden i 2D. Ruta var aldri feil — det var
kartbildet under den som hadde flyttet seg. 3D rasteriserer arket flis for flis
inn i et kvadratisk lerret, og pikselboksen hver flis får er regnet av
UTSNITTETS sider (`t.w / widthM`, `t.h / heightM`). De to nevnerne er ulike så
snart arket ikke er kvadratisk, så boksen har en annen fasong enn flisas
viewBox. Den levende kart-SVG-en arver `preserveAspectRatio="xMidYMid meet"` fra
useMapLoadPipeline, og «meet» svarer da med å krympe kartografien uniformt og
midtstille den: bildet ble riktig midt i flisa og skled mot kantene. Målt i
Chromium bommet en 8×8 km flis i et 12×9 km ark med 870 meter ytterst — mer enn
nok til å legge en elv der ruta gikk. Naboflisene satte `preserveAspectRatio="none"`
selv (useGhostTiles), så det var bare den aktive flisa som fikk letterbox, og et
vanlig kvadratisk enkeltkart gikk fritt — derfor lå feilen upåaktet til
mosaikk-utsnittene ble vanlige. `withPixelSize` tvinger nå `none`, slik flisa
fyller ruta si eksakt.

---

## 2026-08-15 — v5.19.7: Auto-kart er av som standard, og kan fylle ut arket selv

Tre ting som henger sammen.

**Automatikken er AV som standard.** Den var på, med den begrunnelsen at en
opt-in aldri ville blitt slått på nok til at vi fikk måletall å justere tersklene
etter. Det holdt ikke i praksis: den kontinuerlige panoreringen må kunne kjøres
side om side med den manuelle for å kunne sammenlignes, og en automatikk som er
på fra første kartåpning gjør nettopp det umulig. Standardene bor nå i
`src/lib/autoNaboValg.js` med tester på seg — det er den slags avgjørelse ingen
tester manuelt, fordi den bare gjelder enheter som aldri har rørt bryteren.

**«Gjør arket firkantet» er blitt en innstilling.** Automatikken henter én flis
om gangen, så arket får ujevn kant — og 3D og pan-grensa bruker likevel arkets
omsluttende rektangel. Er valget på, fyller automatikken ut hjørnene i halen av
flisa du panorerte fram: like stille, samme gater, samme økt-tak. Den ligger
under auto-bryteren i drawer-en og er bare synlig når automatikken er på, for
uten den er det kanthåndtakene som utvider, og de holder arket rektangulært selv.

Dette er ikke automatikken v1.0.28 døde av. Den leste FORM og bygde utsnitt ingen
hadde bedt om. Denne henger på en bryter brukeren har slått på, og fyrer bare
etter en flis brukeren nettopp panorerte fram. Celle-lista er den samme som
knappen bygger (`firkantCeller`), så banneret og automatikken kan ikke bli uenige
om hva «firkantet» betyr.

**Banneret på kartet gjelder nå bare når automatikken er av.** Med automatikk på
bygges det fliser hele tida, og et banner etter hver av dem ville vært mas om noe
brukeren allerede har tatt stilling til i innstillingene. Med automatikk av er
banneret fortsatt den eneste veien til en firkant, og står som før.

Chipen sier hva som faktisk skjer: «Fyller ut arket … (3 igjen)» i stedet for
retnings-teksten, ikonet blinker med hele arket i stedet for én side, og
kvitteringen kommer først når alt er ferdig — «Arket er firkantet».

---

## 2026-08-15 — v5.19.6: Bygge-ikonet peker faktisk dit flisa hentes

v5.19.4 skrev retnings-logikken for bygge-chipens ikon, men koblet den aldri
til. `lib/flisIkon.js` og `ikonRuter`-computeden fantes og var testet, mens SVG-en
i `MapModeChips.vue` sto igjen med fire hardkodede `<rect>` — de to til høyre
animerte uansett om chipen sa «Vest i lende» eller «Nord i lende». Ingen test så
det, fordi den eneste testen var på funksjonen ingen kalte. Nå tegnes rutene med
`v-for` over `ikonRuter`, så «Vest i lende» blinker de to til venstre, «Nord i
lende» de to øverste, og en diagonal bare hjørnet sitt.

Ikonet har heller ikke lenger fast 2×2. Rutenettet er arket slik det blir ETTER
utvidelsen, klemt til maks to ganger to: er arket én flis bredt og vokser
nordover, står ikonet som en stående stripe med to ruter oppå hverandre, og bare
den øverste blinker. Det er ikke kosmetikk — arket har ingen side-om-side å vokse
i der, så to ruter ved siden av hverandre ville vist en utvidelse som ikke
skjer. Samme regel motsatt vei for et ark som er én flis høyt. `useMapExtend`
eksponerer arkets størrelse som den nye computeden `arkRutenett`, som gjenbruker
nøyaktig samme cols/rows-regning som `extendMapGeometry` — én kilde til hva
arket er, ikke to som kan gli fra hverandre.

---

## 2026-08-15 — v5.19.5: ELI5-svarstil for korte, enkle rapporter

Ny output-style i `.claude/output-styles/ELI5.md`, satt som `outputStyle` i
både `.claude/settings.json` og `.claude/settings.local.json`. Stilen ber Claude
rapportere på norsk klarspråk: vanlige ord, aktiv form, én tanke per setning, og
tre faste punkter — hva ble gjort, virket det, hva gjør jeg nå. Må jeg velge noe,
får jeg maks to valg med en anbefaling. Filstier og kommandoer skal stå eksakt.

Forbildet er ASD-STE100 Simplified Technical English, men det finnes ikke noe
norsk motstykke: ASD-STE100 er et kontrollert språk med en fast godkjent ordliste
på rundt 900 ord, mens norsk klarspråk (Språkrådet, NS-ISO 24495-1) er
prinsipper uten ordliste. Reglene lot seg overføre, ordlista ikke.

Stilfila ligger i repoet med vilje. Lå den bare i `~/.claude/output-styles/`,
forsvant den med sandkassen mens `outputStyle`-nøkkelen ble stående igjen som en
peker til ingenting — og stilen falt stille tilbake til standard. Ingen app-kode
er rørt; `CACHE_VERSION` bumpes bare for å holde de fire versjonsfilene i takt.

---

## 2026-08-15 — v5.19.4: Søket dekker hele arket, zoom-ut mister ikke utsnittet

Fire ting fra testrunden på det kontinuerlige kartet.

**Søket fant bare treff i aktiv flis.** Nå dekker det hele arket. Det var mindre
rett fram enn det høres ut: naboflisene får `data-name` strippet med vilje, og
det er nettopp det attributtet søkeindeksen bygger på — så det holdt ikke å
fjerne et filter, dataene fantes ikke i DOM-en. Navnene leses derfor rett ut av
tekst-labelene i mosaikken, med det delte flis-offsetet, i en EGEN nabo-indeks.
At den er egen er poenget: aktiv-flis-indeksen driver også navne-declutteren, og
den håndterer ikke nestede `<svg>`. Treff dedupliseres på navn og posisjon, så et
sted i overlapp-sonen vises én gang.

**Zoom-ut mistet utsnittet.** Zoomet du ut for oversikt, gled skjermsenteret inn
på en naboflis og auto-promoteringen fyrte etter 1,5 s. Den navigerer, MapView
remonteres, hele mosaikken tegnes på nytt — det synlige flimmeret — og i vinduet
før mosaikken er tegnet tror zoom-gulvet at arket er én flis og klamper deg opp
til 0,5. Promotering gir uansett bare mening når du ser på ÉN flis; nå er den av
når mer enn én får plass på skjermen.

**«Gjør arket firkantet».** Automatikken bygger én flis om gangen — naboen du
faktisk beveget deg mot — så et ark som har vokst av seg selv blir organisk
formet. Det er med vilje, men det koster: 3D og pan-grensa bruker arkets
omsluttende rektangel, så hjørnene står tomme og du kan panorere ut i krem inne i
ditt eget ark. Nå tilbys utfyllingen som et valg med kostnaden skrevet på
knappen. Regelen bak den er den samme bounding-box-varianten som ble forkastet i
v1.0.28 — forskjellen som gjør den trygg er ikke geometrien, men at den henger på
et trykk i stedet for å dukke opp av seg selv.

**Bygge-ikonet peker dit flisa hentes.** De fire små rutene er arket i miniatyr,
og de som animerer er de som ligger i retningen: nord blinker begge de øverste,
nordøst bare hjørnet øverst til høyre. Når flisa er klar står alle fire fylt.
Nord er opp uansett kart-rotasjon — chipen ligger utenfor kartflaten og sier
«Nord i lende» ved siden av seg.

---

## 2026-08-15 — v5.19.3: Bygge-chipen la seg oppå snarvei-raden

Chipen som melder «Henter Nord i lende …» delte topp-slot med snarvei-raden
(Stifinner / Runde / Måling / 3D / Info) og la seg rett oppå den. Raden skjuler
seg allerede for de andre chipene i den sloten — kommentaren i malen sier
eksplisitt at de ville kollidert — men bakgrunnsflis-chipen kom til i v5.19.0
uten å bli lagt til i lista. Nå er den det, og notatet er utvidet så neste chip
i samme slot ikke gjentar feilen.

---

## 2026-08-15 — v5.19.2: Kartet fyller skjermen, og pilene viker for automatikken

Et kart åpnet med hele arket synlig og kremgul letterbox rundt. Det ser ut som et
ark som svever i tomrom, og kanten leser som verdens ende — særlig rart nå som
kartet fyller seg selv mens du panorerer. Nå åpner det på DEKNING: arket dekker
hele viewporten, med omtrent 10 % liggende utenfor skjermkanten. Da avslører et
drag mer KART, ikke mer krem, og kartet føles kontinuerlig fra første frame.

Prisen er ærlig nok at oversikten ikke lenger er det første du møter. Den er ett
trykk unna — «Sentrer» og zoom-ut-gulvet er begge bygget for å vise hele arket —
men den er ikke gratis lenger.

**Kanthåndtakene skjules når automatisk påfyll er på.** Åtte permanente knapper
for noe appen gjør selv er dobbelt opp, og de konkurrerer med kartet om
oppmerksomheten. Slår du auto av, er de der igjen.

Og siden arkkanten normalt ligger utenfor skjermen etter dekningsendringen,
**klamper håndtakene seg til viewporten** når kanten er utenfor synsfeltet. Uten
det ville den ene mekanismen du har med auto AV vært usynlig til du zoomet ut.
Knappene er DOM-knapper i skjermrommet, så de kan trygt gli inn til kanten:
retningen er den samme, og «Nord i lende» betyr det samme enten den står på
arkkanten eller øverst på skjermen.

---

## 2026-08-15 — v5.19.1: Auto-kartet kunne aldri fyre, og «Mine kart» løy om størrelsen

Testrunden på v5.19.0 fant at automatisk flis-påfyll ikke virket i det hele
tatt — ingen chip, ingenting bygd, uansett zoom-nivå. Årsaken er en ren
tidsfeil: intensjons-sporingen kjører fra transform-watchen, altså MENS fingeren
er nede. Intensjonen ble moden midt i draget, `moden`-hendelsen fyrte den ene
gangen den kan fyre, gaten avviste den på `isGesturing` — og når fingeren slapp,
endret ikke transformen seg mer, så sporingen kjørte aldri igjen. Hendelsen var
brukt opp. Det som sto igjen var «veggen»: pan-grensa slipper deg en halv flis
utenfor arket, men der bygges det ingenting.

Nå handler vi på TILSTANDEN «moden» i stedet for hendelsen, og dvele-timeren
restartes ved hver prøve. Da fyrer den først når prøvene stopper — som er
nøyaktig det «brukeren har stoppet» betyr — og gatene kjøres ved fyring, når
`isGesturing` er falsk.

To terskler var dessuten satt for stramt til å nås i praksis. `MAKS_PAUSE_MS`
var 2,5 s, men folk panorerer ved å dra, stoppe og se, og dra videre — så
akkumulatoren ble nullstilt mellom hvert drag og reisen mot arkkanten ble aldri
moden. Den er nå 8 s. `MODEN_DRAG_FRAC` var 0,40, altså 3,2 km på et 8 km-ark,
og det er mye når man er zoomet inn og en full skjermbredde med drag flytter
senteret noen hundre meter. Den er nå 0,25. Det er ikke terskelen som beskytter
mot utilsiktet bygging uansett — det gjør kravet om at du faktisk er på vei UT
av arket.

**«Mine kart» viste flisas størrelse, ikke arkets.** Et kart utvidet til 3×3 sto
oppført som 8 × 8 km, fordi naboflisene er egne poster som skjules i lista. Det
var ikke et galt tall, det svarte bare på et annet spørsmål enn det brukeren
stiller. Siden hver post nå bærer sin egen `utmBbox`, kan unionen regnes ut fra
lista alene, uten å parse en eneste SVG: raden viser «24,0 × 24,0 km · 9 fliser».
Eldre kart uten feltet viser som før.

---

## 2026-08-14 — v5.19.0: Kartet fyller seg selv, og relieffet er kvitteringen

Drar du kartet jevnt i én retning og blir stående, hentes utsnittet du er på vei
mot i bakgrunnen. Kartflaten står bom stille mens det skjer — ingen
full-skjerm-loader, ingen navigasjon, ingen zoom som rykker. Flisa glir inn i
periferien når den er klar, og **relieffet toner inn til slutt**: er det der, er
flisa 100 % ferdig. En chip over kartet sier «Henter Nord i lende …» og så «Nord
i lende er klar», så kvitteringen finnes også for deg som har relieff av.

Funksjonen fantes en gang og ble fjernet, så det er verdt å si hva som er
annerledes. Den gamle SLETTET forrige flis, så det var umulig å scrolle tilbake;
mosaikk-cachen løste det for lenge siden, og her navigerer vi aldri og sletter
aldri. Og den gamle utledet «her mangler det noe» av GEOMETRIEN, som ikke kan
skille en avbrutt bygging fra en diagonal panorering — den bygde utsnitt ingen
hadde bedt om. Triggeren nå leser INTENSJON: retning, akkumulert drag på 40 % av
en flisbredde i samme oktant, og 1,2 sekunder ro. Snur du underveis, avbrytes
byggingen — og bokføringen strykes, for et retningsskifte er et valg, ikke et
hull. Maks tolv fliser per økt, og telleren nullstilles når du trykker et
kanthåndtak selv.

**Relieffet er flyttet ut av tegneløkka, og det er den største ytelsesendringen
her.** Det ble laget synkront, per naboflis, inne i mosaikk-renderingen —
interleavet med opptil tolv DOMParser-kall på 1–5 MB hver. Nå kjører det som et
eget pass i ledige stunder. Samtidig bruker **nabofliser alltid vektor-relieff**,
uansett hva du har valgt for den aktive flisa: raster er den eneste kostnaden som
skalerer med flisetallet, og den gamle data-URL-cachen ble aldri tømt. Vektor er
uansett standardvalget i appen.

**Fliser utenfor utsnittet demonteres nå fra kart-SVG-en** og festes igjen når du
nærmer deg, med hysterese så ingenting flakser på grensa. Gevinsten er ikke
rasterminne — den er at to fullt-dokument-traverseringer skalerer med antall
fliser i DOM: gest-perf-modusen setter en inline strekstil på hver eneste path
ved både start og slutt av hver gest, og lag-synligheten gjør 35 spørringer over
hele dokumentet. Fra tolv festede fliser til typisk fire–ni er det et merkbart
kutt akkurat der fingeren treffer. Fire konsumenter leser geometri rett ut av den
levende SVG-en — 3D-teksturen, brukerminnene i 3D, Stifinneren og
navne-lesingen — og de går nå gjennom en brakett som fester alt midlertidig.

På kjøpet er en latent feil rettet: mosaikk-modellen var kappet til tolv fliser
selv når du hadde bygd seksten, så kanthåndtakene satt for langt inn, du fikk
ikke zoomet ut til hele arket, og pan-grensa stoppet deg for tidlig. Modellen
speiler nå det som faktisk er bygd. Den lagrede kart-posten bærer også sin egen
`utmBbox`, så mosaikken kan plassere en flis uten å parse den først.

**Og en stille produksjonsfeil er borte:** MCP-Workeren bygde HVERT kart uten
N50-stinettet — 179 706 km sti og traktorveg — fordi katalogen leses fra disk og
workerd ikke har noe filsystem. Uthentingen feiler aldri hardt, så ingenting sa
fra. Workeren henter nå de samme flisene over HTTPS fra GitHub Pages, utfallet
returneres fra `bygg_kart`, og deploy-røyktesten feiler hvis stinettet mangler.
Den sjekket før at `totalStiKm` fantes — men det tallet får bidrag fra OSM også,
så det sto grønt hele veien.

`docs/R2_FLISLAGER.md` er en utredning av om Cloudflare og R2 burde bygge fliser
for oss. Konklusjonen er nei, ikke nå: gevinsten er radio-bytes og ikke CPU,
klienten er nettopp gjort vesentlig billigere, og to målinger må foreligge først.

---

## 2026-08-14 — v5.18.6: Hullene i Otersjøen var 0 meter, ikke innsjø

Et nybygd kart over Otersjøen i Lierne hadde to rektangulære hull i innsjøene:
høydekurver stablet i tette rammer under vannlaget i 2D, og i 3D falt
innsjøflata rett ned til havnivå i to sjakter. Kilden er NHM-mosaikken, som
leverer 0 m der den mangler LiDAR-retur — her to felt på 1480×260 m og
840×300 m med 352 m høy kant hele veien rundt. Reparasjonen fantes allerede
(Terrarium-fyllet, laget for grensekart), men gaten spurte om andelen av arket:
2 % kreves, hullene utgjorde 1,1 % av et 6,4×6,4 km-ark, og ingenting skjedde.
Et hull koster like mye uansett hvor stort arket rundt det er, så gaten spør nå
om FORMEN i stedet — en ~0 m-klynge der hver nabo utenfor er minst 30 m høyere
er et datahull, for et ekte terreng når aldri 0 m uten å gå gjennom
mellomhøydene.

To andre veier inn til et DEM hoppet dessuten over reparasjonen helt. 3D hentet
sitt eget gitter gjennom flis-cachen — det er grunnen til at hullene var
tydeligst nettopp der — og headless (MCP-serveren og fasiten) kjørte aldri
fyllet i det hele tatt, så MCP-bygde kart beholdt hullene appen var ferdig med.
Begge kjører nå det samme fyllet med den samme trygge degraderingen. Målt på
Otersjøen: DEM-minimum 0 → 317 m, og høydekurvene i hull-området faller fra 152
til 118 features fordi stabelen fra havnivå og opp langs hullkanten forsvinner.

Fasiten står uendret — ingen brudd, ingen avvik, og ingen av de seks kartene
trigger fyllet i det hele tatt. Det er den beste målingen vi har på at klausulen
er presis: Henningsvær er 90,8 % vann og leser ~0 m over hele havflata, men der
skråner terrenget opp fra vannkanten gjennom mellomhøydene, så kanten er lav og
klyngen er ikke et hull. Bare klynger som ligger i bunnen av en klippe fanges.

---

## 2026-08-13 — v5.18.5: Avbrutt kart-utvidelse bokføres, ikke gjettes

En kart-utvidelse som ble avbrutt — reload, app-lukking, eller en nabo-flis som
feilet midt i løkka — etterlot et ark med hakk i ytterkanten, og «Fyll hullene»
dukket ikke opp. Reparasjons-mekanikken var verken fjernet eller ødelagt: den
leter etter INNELUKKEDE hull, med vilje, fordi en bounding-box-variant en gang
rapporterte fantom-hull under vanlig panorering og bygde utsnitt ingen hadde bedt
om. Men en utvidelse fyller nettopp perimeteret, og et hakk i ytterkanten ser
identisk ut enten det kommer av avbrutt bygging eller av at brukeren panorerte
diagonalt. Informasjonen finnes ikke i formen.

Den finnes i intensjonen. `extendMap` vet nøyaktig hvilke fliser den satte seg
fore å bygge, men holdt det bare i minne — så det var borte etter reload. Planen
skrives nå ned i localStorage før byggingen starter og strykes flis for flis
etter hvert som de lykkes. Et avbrudd etterlater dermed en presis liste over det
som mangler, uten terskler og uten falske positive. Banneret leser begge kilder:
bokføringen for hakk i kanten, geometrien for innelukkede hull og for fliser som
ble kappet ut av cachen lenge etterpå. De slås sammen på celle-identitet, så en
flis begge finner tilbys én gang.

To detaljer på veien: `finally` i `extendMap` tegner nå mosaikken og teller på
nytt selv når løkka feilet, så banneret kommer med en gang i stedet for ved neste
tilfeldige mosaikk-endring — og lista har et tak på 24 fliser, siden den ikke er
en logg, men et svar på «hva mangler nå».

---

## 2026-08-13 — v5.18.4: X-en i 3D-viseren var synlig, men død

Feilet 3D-visningen — for eksempel etter en ufullstendig kart-utvidelse — sto man
igjen i et svart bilde med en lukkeknapp som ikke gjorde noe. Escape virket, og
Android-tilbakeknappen virket, men ingen av dem finnes som knapp på skjermen.

Årsaken er ren stabling: laste- og feilmeldingene er fullskjerms lag på z-20,
altså OVER topprada på z-10 der X-en sitter. Overlayene er nesten helt
gjennomsiktige, så X-en var fullt synlig — trykket havnet bare i laget foran den.
Begge overlayene er nå `pointer-events-none`; de er ren informasjon og trenger
ingen treff selv.

**Røyktesten kunne ikke fange dette, og gjør det nå.** Den lukket viseren med
`el.click()` fra `page.evaluate`, som sender hendelsen rett på elementet og ikke
bryr seg om hva som ligger over det — en død knapp ser identisk ut med en levende.
Sjekken bruker nå et ekte Playwright-klikk, som treffer det øverste elementet i
punktet og feiler hvis noe dekker knappen. Verifisert begge veier: rød uten
fiksen, grønn med.

**Om hull-reparasjonen: den er ikke fjernet, og den er ikke ødelagt.** Banneret
«Kartet har N hull etter en avbrutt utvidelse» med «Fyll hullene»-knapp er fullt
kablet fra `useMapExtend` gjennom `MapStatusOverlays`. Men `findGridGaps` krever
at en manglende celle er OMSLUTTET — flis på begge sider langs minst én akse — og
det er et bevisst valg som står dokumentert i `tileCache.js`: en tidligere
bounding-box-variant rapporterte fantom-hull under vanlig panorering og bygde
utsnitt ingen hadde bedt om. Prisen er at et hakk i YTTERKANTEN ikke fanges, og
det er nettopp det en avbrutt utvidelse etterlater. Målt: et innelukket hull
finnes (`["1,0"]`), mens en avbrutt utvidelse med én eller to manglende celler
gir `[]`. Ingenting er endret her — geometri alene kan ikke skille «avbrutt
bygging» fra «diagonal panorering», så en ekte løsning må bokføre hva utvidelsen
SATTE SEG FORE å bygge. Det er en ny mekanisme, ikke en feilretting.

---

## 2026-08-13 — v5.18.3: Én kilde til vann, og bekkene kommer tilbake

Fasit-suiten meldte 26 avvik på alle seks kart, og de handlet alle om vann.
Rondvassbu hadde falt fra 72,7 til 14,6 km elv, Kolstadøya fra 7,5 til 0, Gjende
fra 119 til 44 vannflater. Ingen hadde rørt vann-koden. Det som hadde endret seg
var at NVE svarte.

**Én kilde, to feil.** `fetchN50Water` hentet en gang HELE N50-vannstacken —
Havflate, Innsjø og ElvBekk. I juli ble den lagt om til NVE Innsjødatabasen, som
leverer innsjøer og ingenting annet: ingen elveløp, ingen bekker, ingen sjø.
Flaggene som styrer hva OSM-vann som skal undertrykkes beholdt både navnene og
oppførselen sin. Så `n50HasFreshwater` — sant så snart kilden returnerte én
innsjø — fortsatte å undertrykke OSM sine bekke- og grøfte-LINJER, som ingenting
lenger erstattet. Flagget avledes nå av hva kilden FAKTISK inneholder: en
innsjø-kilde undertrykker innsjøer, en kilde med bekker undertrykker bekker.

**Og de to pipelinene sprikte.** Appen har hele tiden gjort per-flate
dekningstester (NVE er autoritativ DER den har en innsjø, OSM fyller hullene) og
beholdt elveflater uansett. Den headless kart-byggingen — som MCP-serveren og
fasit-suiten bygger gjennom — hadde sin egen, grovere variant: fikk den én eneste
innsjø fra kilden, kastet den ALT OSM-vann og beholdt bare kildens innsjøer. Det
er den som forklarer de største tallene. Sammenslåingen bor nå i én fil,
`lib/vannMerge.js`, som begge bruker.

Appen var altså delvis rammet (bekkene) og MCP-bygde kart fullt ut (bekker,
elveflater og halvparten av innsjøene). Fasiten er ikke oppdatert med
`--oppdater` — den skulle ikke gjøres grønn, den hadde rett.

**Fasit-baselinen er målt i CI, ikke her.** `--oppdater` er bare korrekt der
alle kildene svarer. På en utviklingsmaskin — eller i en sandkasse der NVE gir
403 — måler man en degradert pipeline og skriver de tallene inn som sannhet,
stikk motsatt av hva fasiten er til for. Oppdateringen er derfor en knapp på
fasit-workflowen (`workflow_dispatch` med `oppdater`), som commiter den nye
baselinen etter at diffen er lest i en vanlig kjøring. De 11 avvikene som sto
igjen etter fiksen var alle konsekvenser av at NVE-geometrien nå FAKTISK brukes:
flere ekte øy-hull (Vardåsen 0 → 3), 7 % mer vannareal fordi NVE-innsjøene er
N50-avledet og litt rausere enn OSM sine, og et par korte strekk der en sti
klipper NVE-strandlinja — den siste advarselen sto i CI-loggen allerede før noen
av endringene her, altså fra NVE og ikke fra koden. Gjende gikk motsatt vei og
mistet 236 m sti gjennom vann.

**Fasiten måler nå koden den beskytter.** Vann-sammenslåingen sto i
`createMapFlow.js`, som ikke var blant filene som utløser fasit-kjøringen — så
ingen gate så at de to pipelinene drev fra hverandre. Både `vannMerge.js` og
`createMapFlow.js` er lagt inn nå.

---

## 2026-08-13 — v5.18.2: Den røde deployen som har stått rød siden 9. august

Hver merge til master ga «Run failed». Det var ikke PR-sjekkene — de har vært
grønne hele veien — men **Deploy MCP-worker**, som feiler på hver eneste push som
rører `src/lib/**`, altså nesten alle. Den har feilet siden 9. august (v5.0.16),
og feilmeldingen sto i en workflow ingen leser før den har feilet mange nok
ganger.

**Hva som var galt.** `mcp/headless.js` bundles inn i Cloudflare-Workeren. Den er
skrevet for Node, og v5.0.16 la til en katalogsti regnet ut på modulnivå:
`fileURLToPath(import.meta.url)`. I workerd er `import.meta.url` undefined, så
Workeren kastet `TypeError: The "path" argument must be of type string` i det den
startet — og Cloudflare avviser en versjon som ikke kommer opp. Stien regnes nå
ut lazily, og bare der det finnes et filsystem. Uten disk hopper headless over
N50-sti-flisene i stedet for å be om en URL den ikke kan slå opp.

**Hvorfor ingen gate fanget det.** `npm test` kjører i Node. `npm run build`
bygger appen, ikke Workeren. `wrangler deploy --dry-run` bundler, men kjører
aldri modulen. Og `wrangler check startup` — som høres ut som akkurat denne
sjekken — profilerer oppstarten og returnerer 0 selv når Workeren kaster. Det
eneste som fanger det er å faktisk STARTE den.

**Så det er det vi gjør nå.** `npm run boot:workers` starter alle tre Workerne i
den ekte runtimen (`wrangler dev --local` → workerd, ingen Cloudflare-konto,
ingen nett-avhengighet) og spør dem. Den kjører på PR-er som rører
`cloudflare/`, `mcp/`, `src/lib/` eller `src/composables/`. Sjekken er «svarer
runtimen?», ikke «finnes ruta?» — lende-proxy svarer 404 på alt annet enn sine
to ruter, med vilje, og et krav om 200 ville gjort den evig rød uten at noe var
galt. Gaten er verifisert begge veier: den feiler på den gamle koden og passerer
på den nye.

---

## 2026-08-13 — v5.18.1: Kartbildet kommer på terrenget også med ni fliser

To ting fra testrunden på v5.18.0. Begge er fra samme sted: 3D dekker nå hele
arket, og to antakelser som holdt for én flis holder ikke for ni.

**Månelandskapet.** Med ni fliser ble terrenget en gråhvit gipsmodell uten
kartografi. Årsaken var at hele arket ble serialisert til ÉN SVG-streng og
dekodet som ett bilde: det gikk med to og fire fliser og brakk ved ni — bildet
lastet ikke, og motoren falt til gråtone-relieffet, som er akkurat det
månelandskapet. Nå rasteriseres flisene HVER FOR SEG og tegnes inn i sin egen
rute av lerretet. Kostnaden per dekoding er en niendedel, strengen vi bygger er
aldri større enn ett kart, og en flis som feiler koster bare sin egen rute i
stedet for hele kartbildet. Samtidig strippes alt relieff ut av flisene og bakes
fra utsnittets egen DEM: én sømløs belysning over hele arket i stedet for ett
base64-PNG per flis, hver med sin egen kant — og det er megabyte mindre å dekode.
Skulle det likevel gå galt, sier visningen fra i stedet for å la deg stå med et
månelandskap uten forklaring, og røyktesten feiler nå på den meldingen; et grønt
«canvas 1080×2000» sa ingenting om hva canvas-en faktisk viste.

**«Du er utenfor dette kartet.»** Varselet måltes mot den aktive flisa alene, så
det slo inn med GPS på i det du utvidet kartet — selv om du sto midt i arket du
nettopp hadde bygd, og posisjonen din var tegnet riktig oppå naboflisa hele
tiden. Nå måles det mot hele arket, og det oppdateres i det en ny naboflis er på
plass i stedet for å vente på neste GPS-fiks. Det retter to ting til på kjøpet:
«Sentrer» finner deg når du står på en naboflis, og turfremdrift langs en rute
slutter ikke å regne når ruta krysser en flisekant.

---

## 2026-08-12 — v5.18.0: 3D viser hele kartet, og turen er noe du kan se deg rundt i

Fem ting fra testrunden i 3D, og den største er at 3D-visningen nå bygger HELE
arket. Har du utvidet kartet med kanthåndtakene, var det bare flisa i midten som
ble terreng — et 3×3-ark mistet åtte niendedeler i det du trykket «3D». Nå regnes
utsnittet av mosaikk-kanten (samme union pan-grensa bruker) sammen med rutas
bounding-boks, DEM hentes for hele utsnittet, og kartteksturen tar med
naboflisene. Ytelsen holder seg fordi taket ikke er antall fliser men det som
allerede finnes: terrengmeshen desimeres til 512 celler uansett størrelse, og
mosaikken tegner maks 12 nabofliser. Det du BETALER er oppløsning — teksturen er
det samme 4096²-lerretet uansett hvor stort området er, så et 3×3-ark får
kartbildet i en tredjedel av detaljen per meter, og rasteriseringen av SVG-en tar
noe lenger tid ved åpning. Med utvidelsen kom tre feil fram som hadde ligget der
hele tiden: naboflisenes stinett, brukerminner og navn ble lest ut med
flis-LOKALE koordinater og lagt oppå den aktive flisa, forskjøvet med hele
flisebredder. Regnestykket som retter det bodde i tre nesten like kopier og bor
nå i én fil, `lib/svgNestedOffset.js`. Naboflisenes navn (topper, vann, steder,
hytter) blir nå nåler de også — de står ikke i søkeindeksen, som med vilje bare
dekker aktiv flis, så de leses rett ut av navnelabelene i mosaikken.

**Turen er ikke lenger noe du bare ser på.** Kameraet lå låst til ruta under
avspilling, og det opplevdes rart når resten av visningen inviterer til å
utforske. Nå ligger kameraet litt lenger ute og høyere (35° over horisonten i
stedet for 32°, 40 % lengre bak), du kan dra og pinche fritt mens turen ruller —
kameraet FØLGER fortsatt ruta hele tiden — og legger du fingeren stille et lite
øyeblikk, blir kameraet stående der det er så du kan se rundt deg, opp og ned,
mens turen går videre uten deg. Slipper du, glir det mykt tilbake bak ruta.
Play og «start på nytt» setter kameraet tilbake i standardposen skrått bakfra, i
stedet for å arve utsikten du sto i — når utforsking er poenget underveis, må det
finnes ÉN forutsigbar vei tilbake til «vis meg ruta».

**To nåler tett i tett.** Nåler blåses opptil 5× opp med avstanden så de kan
lokaliseres i horisonten, men declutteren regnet med en fast boks for en nær nål
— så to fjerne nåler kunne stå med hodene delvis oppå hverandre. Boksen måles nå
i skjermrommet, fra fot til hode, og av to som konkurrerer om samme flekk vinner
den nærmeste betrakteren.

**Og to småting.** Knappen på infokortet het «Videre →», et arvestykke fra den
første 3D-visningen der kortene bare var severdigheter langs en valgt sti; nå er
det en X som lukker. Og visningen åpner med kun nålene på — kurvene sto på før,
men sammen med stinettet, nålene og en rute ble det fire lag over hverandre i det
første sekundet, og førsteinntrykket er det eneste som ikke kan slås på igjen.

---

## 2026-08-12 — v5.17.0: Søketreffene blir faktisk skilt, og eksporten lar visningen stå

To ting fra testrunden. Kvalifikatoren fra v5.16.0 virket i logikken men ga
INGENTING i praksis, og eksporten nullstilte en rotasjon den ikke burde røre.

**Hvorfor ingen kvalifikator kom fram.** Målt mot Nominatim (2026-08-12): funksjonen vi
gjenbrukte, `nearestPlaceLabel`, er laget for GPS-posisjonen din og velger med
vilje det mest LOKALE navnet — «Hauger», «Rød», «Grimsrud», altså gårdsnavn. Til
å skille søketreff vil man ha motsatt prioritet, det mest GJENKJENNELIGE. I
tillegg gjorde tre raske reverse-kall rett etter søket at Nominatim svarte 429, og
feilen ble svelget i stillhet — treffene sto ukvalifiserte, som er nøyaktig det
som ble observert. Nå: `stedsnavnKandidater` rangerer tettsted/bydel/grend foran
gård, kalleren tar første kandidat som TILFØRER noe (så «Asker» hoppes over til
fordel for «Rønningen»), det er 1,1 s mellom oppslagene, og hvert treff
oppdaterer lista straks det er skilt i stedet for at alle venter på alle.

**Og et gratis skille vi kastet.** SSR vinner dedupliseringen med god grunn
(autoritativ norsk skrivemåte), men Nominatim-tvillingen på samme koordinat kan
vite mer: «Vardåsen, Tofte» mot SSR-ens «Vardåsen, Asker». Nå plukkes det
sted-leddet opp før dubletten forkastes — helt uten nettverkskall.

Resultatet for de tre Asker-treffene, målt: «(Rønningen)», «(Tofte)» og
«(Grimsrud)». Merk at tettsted-nivået eieren håpet på — «Dikemark», «Røyken» —
IKKE finnes i Nominatims reverse-svar for disse punktene; det største som
finnes er en bydel, ellers en gård. Det står dokumentert i `geocode.js` med
måledata, så ingen leter etter det på nytt.

**Eksporten lar visningen stå.** v5.16.0 nullstilte rotasjonen før eksport.
Det virket, men zoom, rotasjon og utsnitt er noe brukeren har lagt til rette
med vilje. Fila blir nord-opp uansett, og labelene rettes i klonen —
skjermen forblir urørt.

Bonusfunn: det er minst FIRE topper som heter Vardåsen i Asker, ikke to. Etter
kommunesammenslåingen i 2020 er Asker, Røyken og Hurum én kommune.
## 2026-08-12 — v5.16.1: Hvorfor kryss-domene-kode hører hjemme i MapView

Ingen kodeendring. Gjeldsseksjonen i CLAUDE.md har fått eierens begrunnelse for
at Stifinner-glue-en skal bli liggende, og den er bedre enn min egen: jeg
argumenterte med at 23 avhengigheter er for mange, altså at uttrekket ville bli
stygt. Han peker på at kode som møtes på tvers av domener HJELPER orienteringen
når den ligger samlet i det sentrale viewet — Claude leser aldri hele kodebasen,
men leser alltid noe av MapView, så et kryss som er synlig der er lettere å
forstå enn ett som er skjult i en composable ingen oppgave tvinger fram.

Forskjellen betyr noe for neste økt: målet er ikke færrest mulig linjer i
MapView, det er at det som står der skal fortjene å stå der.

---

## 2026-08-12 — v5.16.0: Fem like søketreff, og eksport som viser det du får

**Søk: «Vardåsen, Asker» ga fem identiske rader.** Årsaken er ikke en bug i
dedupliseringen — den er at SSR registrerer NAVNEOBJEKTER, ikke topper. Etter
kommunesammenslåingen i 2020 er Røyken, Hurum og gamle Asker én kommune, så to
åser OG det som er oppkalt etter dem (alpinanlegg, boligfelt, kirke) deler både
navn og kommunenavn. Etiketten vår var bare «skrivemåte, kommune», så alt så
likt ut.

Treffene fjernes ikke — de er forskjellige steder, og du skal kunne velge. De
kvalifiseres i stedet, med det billigste som skiller: først navneobjekttypen,
som vi allerede fikk gratis fra SSR men aldri viste («Vardåsen, Asker
(alpinanlegg)»), og for de som fortsatt er tvetydige ett reverse-oppslag som gir
nærmeste stedsnavn — «Vardåsen, Asker (Dikemark)» mot «(Røyken)». Typen legges
på med én gang, så lista kommer like raskt som før; oppslaget skjer etter første
visning og oppdaterer lista når det lander. Typen settes bare når den VARIERER i
gruppa: «(ås)» bak to åser hjelper ingen.

**Eksport nullstiller nå rotasjonen på skjermen først.** Den eksporterte SVG-en
er alltid nord-opp, så det du ser skal være det du får. Rettelsen i v5.14.0
gjorde labelene vannrette i fila; denne gjør at kartet på skjermen også snapper
til nord når du trykker Lagre, i stedet for at fila ser annerledes ut enn kartet
du nettopp la til rette.

---

## 2026-08-12 — v5.15.1: Kart over MapView, og to punkter målt og forkastet

Opprydningen er ferdig: 4 897 → 3 150 linjer over åtte leveranser, sytten
domener ute i egne composables. Denne siste posten legger ikke til kode — den
legger til et KART øverst i MapView.vue: hva som bor der, hva som er flyttet ut
og hvor, hvilke kall som ikke kan flyttes, og hva du skal kjøre før du endrer
noe. Problemet med fila har hele tiden vært at ingen leser den i sin helhet;
tretti linjer med oversikt er verdt mer enn de neste hundre linjene som kunne
flyttes.

To gjenstående punkter ble målt og forkastet, og begrunnelsen står i CLAUDE.md
så de ikke tas opp på nytt uten nye argumenter. **Stifinner-glue-en** (212
linjer) har 23 avhengigheter — en composable med 23 deps er MapView med et
lengre kallsted, og koden er ikke en søm men et kryss der fire domener møtes.
**Drawer-ens 111 props** ville spart ~60 mal-linjer (2 % av fila) mot å endre
prop-kontrakten i åtte barn-komponenter, der feilmodusen er en feilstavet
prop-sti → stille død funksjon. Vue kaster ikke på udefinerte props, og det er
nettopp der verktøyene mine er svakest.

---

## 2026-08-12 — v5.15.0: Gest-perf og pan-grensene ut av MapView

To composables til: `useGestPerf.js` (hva som slås av under pan/pinch/rotasjon,
pluss jank-måleren) og `usePanGrenser.js` (hvor langt kartet kan dras, hvor langt
ut det kan zoomes). MapView er 3 153 linjer.

`useGestPerf` er den mest sårbare av alle uttrekkene så langt, og toppkommentaren
sier hvorfor: hvert tiltak der er usynlig når det virker. Fjerner du
`.is-zooming`, relieff-skjulingen eller dash-overstyringen, brekker ingenting
visuelt — kartet blir bare hakkete igjen på mobil, og ingen test hadde sagt fra.
Derfor har den nå en røyk-sjekk som krever at modusen slås PÅ midt i en gest og
ryddes bort etterpå. Den utsatte gjenopprettingen (120 ms) er også dokumentert:
snap-back-repainten skal ikke lande på samme frame som compositorens siste
re-raster.

Sjekken avslørte en svakhet i røyktesten selv: hjul-gestene pekte midt i SVG-ens
bounding box, som etter tidligere dyp-zoom-sjekker ligger utenfor vinduet — så
musen havnet i tomrommet og eventet traff ingenting. Alle hjul-gester peker nå
midt i viewporten. `frie-variabler` lærte samtidig å se flere deklaratorer per
setning (`let minX = 0, minY = 0`), som ga fire falske treff.

---

## 2026-08-12 — v5.14.0: Vannrette navn i eksport av rotert kart

Har du rotert kartet på skjermen og så eksportert til PDF, SVG eller PNG, kom
alle navnene ut på skrå — mens selve kartet var riktig nord-opp. Målt på et
40°-rotert Vardåsen: 179 skjeve labels i fila.

Årsaken er at de to tingene bor på hver sin side av samme problem. Rotasjonen
ligger som en CSS-transform på wrapper-diven, ikke på SVG-en, så den eksporterte
SVG-en er ALLTID nord-opp. Skjermen counter-roterer hvert navn (`rotate(-40)`)
for at de skal stå vannrett mens kartet står på skrå — og den counter-rotasjonen
fulgte med ut i klonen, der det ikke lenger var noe å motvirke.

`applyUprightLabels` tar nå en rotasjons-overstyring, og eksporten kaller
`applyUprightLabels(0)` rett før den kloner og uten argument etterpå. Begge
kallene er synkrone med kloningen imellom, så mellomtilstanden rekker aldri å
tegnes på skjermen. Gjelder PDF, SVG, PNG, print — og 3D-teksturen, som bruker
samme markup.

Feilen er eldre enn nattens opprydning; eksporten har aldri rørt
label-rotasjonen. Ny røyk-sjekk vokter hele kontrakten, inkludert at skjermen
kommer tilbake til brukerens rotasjon: «179 skjeve på skjerm → 0 i fil → 179
tilbake på skjerm».

---

## 2026-08-12 — v5.13.0: Kartsøket ut av MapView

`useKartSok.js` overtar fritekst-søket i kartet: treff-lista, highlight-ringen,
tastaturnavigasjonen og `panToSettled` — den som sentrerer et treff robust mot
mobil-tastaturet. Kommentaren om HVORFOR den er skrevet som den er (layout-
viewporten er krympet mens tastaturet står oppe, og Android blurrer søkefeltet
før click-handleren rekker å kjøre) følger med inn i fila. MapView er 3 283
linjer, ned fra 4 897.

Det GLOBALE stedssøket ble stående med vilje: å velge et treff fra «Andre
steder» BYGGER ET NYTT KART, og hører til bygge-domenet, ikke til søket.
Composable-en kaller bare `clearGlobalSearch()`.

Ny røyk-sjekk som gjør begge halvdelene av jobben: den finner et stedsnavn som
faktisk står i kartet, søker på fire bokstaver av det, velger treffet og krever
BÅDE at highlight-ringen dukker opp OG at kartet panorerer dit (målt: «Bondi» →
4 ring-noder, transform endret). Den avdekket samtidig at highlight-chippen
erstatter fane-raden mens den står — så sjekken fjerner markeringen etterpå.
Nøytral-tilstand-regelen har nå kostet to sjekker; den er verdt å huske.

---

## 2026-08-12 — v5.12.0: Eksport, tema og GPS-tips ut av MapView

Tre uavhengige uttrekk: `useKartEksport.js` (SVG/PNG/PDF/print, med
markup-byggingen som baker inn temaet og klipper bort spøkelses-flisene),
`useTemaBytte.js` (tema-variabler + diagnose-modus) og `useGpsTips.js`
(debug-linja, «kopier koordinater» og de tre avvisbare meldingene). MapView er
3 356 linjer — ned fra 4 897 der opprydningen startet.

Denne runden ga tre lærdommer verdt å skrive ned, alle funnet av verktøyene og
ikke av flaks:

**Hoisting-fella.** `function applyTheme()` er hoistet, så `useMapLoadPipeline`
kunne motta den som verdi selv om den sto lenger ned i fila. Som composable-retur
er den en `const` fra en destrukturering — ikke hoistet — og appen krasjet med
«Cannot access applyTheme before initialization». Kallet måtte flyttes over
pipelinen. Sjekk hvem som mottar en funksjon før du flytter den ut.

**Verktøyene så bare én retning.** navnediff finner navn som forsvant fra
MapView, men ikke at en fersk composable refererer noe som ble STÅENDE. Det
skjedde to ganger på rad (`withColophon`, og `wrapperRef` + `visibleLayers` +
`DEFAULT_VISIBLE_LAYER_KEYS`) og ble begge ganger funnet av røyktesten — altså
først etter et bygg og en nettleser-start. Nå finnes `npm run frie -- <fil>`,
som finner dem på et sekund.

**En sjekk kan lyve i min favør.** Første versjon av tema-sjekken leste `--bg`
fra et element som ikke fantes, sammenlignet «» med «» og var fornøyd. Nå leses
den fra `[data-map-inner]` og krever at verdien faktisk endrer seg
(«» → «#14181c»). Eksport-sjekken hadde samme slag feil i motsatt retning: den
leste 4 kB av en 77 kB SVG og meldte «mangler ISOM-lag».

---

## 2026-08-12 — v5.11.0: Nærhetsvarsel og måleverktøy ut av MapView

To små, rene uttrekk: `useNaerhetsvarsel.js` (inngangen fra PUNKT-arket —
config-panel, arming, gjenoppretting etter reload, skjermlåsen som holder
alarmen i live) og `useMaaling.js` (distanse langs linje, areal av lukket
polygon). MapView er 3 573 linjer. Måleverktøyet måtte opprettes FØR
useSymbolRenderers, som trenger vertices-refene — `renderMeasure` kommer
tilbake som tilbakekall.

Denne runden ga også en regel til røyktesten: **en sjekk skal forlate appen i
nøytral tilstand.** Måle-sjekken lot appen stå i måle-modus, som bytter ut
fane-raden, og neste sjekk fant ikke 3D-knappen. Nå avslutter den målingen selv.

---

## 2026-08-11 — v5.10.0: Kart-knottene ut av MapView

341 linjer flyttet til `useKartKnotter.js`: strek- og relieff-knottene,
tekst-skala, font-bytte, sti-farger og FAB-panelene som finjusterer dem. MapView
er 3 673 linjer. Tre lag som lett forveksles bor nå i samme fil med forskjellen
skrevet ned: knotten er global og persistert, panelet er per kart, og temaet kan
slå relieffet av uten å lagre noe (`reliefAutoOff`) fordi monokrom-temaene mister
uttrykket sitt av en gråtone-gradient. Per-kart-bindingen ble samlet i én
`bindKartId(id)` — tidligere tre separate kall der det var mulig å glemme det
tredje ved neste kartbytte.

Estimatet mitt for denne blokka var 518 linjer og «ett domene». Ved gjennomlesing
var det fire: knottene, standarder for nye kart, maks-fliser og navnespråk lå
flettet i hverandre. De tre siste ble stående — et uttrekk skal følge en søm, ikke
et linjetall.

Røyktesten fant to ting underveis. Skuffens ✕-knapp hadde verken tekst eller
`aria-label` (nå rettet — den var usynlig for skjermlesere). Og FAB-knottene
styres av `pointerdown`/`pointerup` via useLongPress, ikke `@click`, så et
programmatisk klikk gjør bokstavelig talt ingenting på dem — verdt å vite neste
gang noe skal testes eller automatiseres der.

---

## 2026-08-11 — v5.9.0: Navn-LOD og viewport-culling ut av MapView

Første uttrekk med sikkerhetsnettet under seg, og det merkes: 328 linjer flyttet
til `useNavnLod.js` og `useViewportCull.js` uten en eneste runde med
feilsøking i nettleseren. MapView er nå 3 975 linjer. De to hører sammen fordi de
utløses av det samme — endret utsnitt — men gjør motsatte ting: LOD-en velger
hvilke navn som får plass, culling skjuler vektorer utenfor synsfeltet. Begge
har fått en røyk-sjekk med ekte tall: seks hjul-tikk tar navne-LOD-en fra 95 til
55 skjulte navn, og 16 tikk culler 701 elementer. Sjekkene krever et ekte kart
(`--ektekart`) fordi demo-kartet i repoet har sju labels og ingen bbokser — CI
bygger derfor et ferskt Vardåsen-kart, og hopper synlig over sjekkene hvis
kildene er nede. Navnediff-en fikk også en rettelse den fortjente: den så ikke
utrackede filer, så nye composable-er ble rapportert som «uforklart borte».

---

## 2026-08-11 — v5.8.1: Sikkerhetsnett før neste uttrekk

Tre monteringsfeil i v5.8.0 passerte 1 978 enhetstester og produksjonsbygget
uten en lyd, og ble bare funnet fordi jeg tilfeldigvis startet en nettleser.
Skal 2 300 linjer til flyttes ut av MapView, må det ikke være tilfeldig.
`npm run royk` monterer `/kart/vardasen` i Chromium og TRYKKER på hvert
uttrukket domene — lag-toggle, deling, GPS, 3D-inngangen — og feiler på enhver
JS-feil i konsollen. `npm run navnediff` dekker den andre feilklassen: hva
forsvant ut av MapView i denne endringen, hvem overtok det, og hva som er borte
uten forklaring. Begge er verifisert mot den ekte feilen: sletter man
`useReliefRender`- og `useGhostTiles`-blokkene på nytt, sier navnediff «tre
composable-kall forsvant, sju navn er fortsatt brukt» og røyktesten svarer
`ReferenceError: ghostRects is not defined`. Egen CI-jobb på PR-er som rører
MapView, composable-ene eller komponentene. Under arbeidet fanget røyktesten
også seg selv: første versjon gjenbrukte en eksisterende `dist/` og rapporterte
altså på kode som ikke lenger sto i `src` — den bygger alltid nå.

Første kjøring i CI fant med en gang en ekte feil ingen hadde sett: det sporede
demo-kartet `public/maps/vardasen.svg` er bygget FØR v2.4.17 og har fortsatt
`points="1.25mm,…"` i Blokkmark-mønsteret. `points` tar ikke enheter, så
nettleseren forkastet attributtet og ISOM 210 var et tomt mønster i demo-kartet
(det ekte kartet bygges av CI ved deploy og er upåvirket). Mønsteret er nå
konvertert til bruker-enheter i den sporede fila.

---

## 2026-08-11 — v5.8.0: Fem domener ut av MapView

MapView.vue er appens største risiko fordi alt møtes der og ingen — verken
menneske eller Claude — ser hele fila om gangen. Fem domener er nå flyttet ut i
egne composables: 3D-inngangen (`use3dEntry`), utgående deling
(`useKartDeling`), innkommende tur-lenker (`useDeltTur`), lag-styringen
(`useLagStyring`) og GPS/sporing (`useGpsSpor`). Fila går fra 4 897 til 4 281
linjer, og hver ny fil har toppkommentaren som forklarer hvorfor den finnes og
hva som er farlig i den — timing-kravene for tur-restore, iOS-gesten som må
starte kompasset, hvorfor lag-styringen har tilbakekall i stedet for importer.
Ingen atferd er endret; uttrekket er rent flytting pluss avhengighetene gjort
eksplisitte. Verdt å merke: tre monteringsfeil oppsto under flyttingen, og
ingen av dem ble fanget av 1 978 enhetstester eller av produksjonsbygget —
kun av en ekte nettleser. Det er argumentet for at røyktesten hører til
verktøykassa når MapView røres.

---

## 2026-08-11 — v5.7.1: Fasit for kart-pipelinen, og gjelden skrevet ned

Nesten hver tiende utgivelse i denne loggen har handlet om vann, sjø, kyst eller
DEM. Ikke fordi koden er dårlig, men fordi feilene bor i SAMMENSETNINGEN av fem
autoritative kilder på ekte geografi — og enhetstestene tester rene funksjoner.
`npm run fasit` bygger nå seks ekte kart og sjekker invarianter mot en lagret
fasit: Vardåsen (referanse), Kolstadøya (øyer = hull i vann), Strykenåsen (brutt
stinett, elv, hovedvei), Gjende (stor innsjø, DEM-nedskalering), Henningsvær
(skjærgård), Rondvassbu (høyfjell). Stedene er valgt etter feilklasse, ikke
utsikt — hvert av dem er et åsted fra denne loggen. Kjøres i CI ved endring i
pipelinen og ukentlig, siden kildene endrer seg under oss.

Invariantene sjekker at vann finnes der det skal, at øyer beholder hullene
sine, at konturer og vegetasjon ikke males ute i vannet, at ingen ring er så
grovmasket at den må være en usydd multipolygon, og at stinettet finnes.
Sjekkene er enhetstestet offline med syntetisk SVG — en sjekk som ikke virker
er verre enn ingen sjekk.

Fasiten fant fire feil under bygging, alle i MÅLINGENE, og hver av dem ble
avslørt av et ekte sted: øy-hull som ble regnet som vann (Kolstadøya, 131 %
vanndekning), ringarealer utenfor kartutsnittet (samme sted, 119 %), casing +
kjerne telt som to stier (Vardåsen, 185 km sti i 17 km²), og tre forsøk på å
kjenne igjen en usydd ring — «mye vann» feilet Henningsvær, som ER 91 % sjø;
«tynn flate over hele kartet» feilet Drammenselva; «få punkter i ytre ring»
feilet Henningsvær igjen, fordi den autoritative sjøgeometrien har grovt omriss
og all detaljen i 241 hull. Den som holder er areal per punkt over hele flata.

Den ene ekte funnet er datakvalitet, ikke kode: en 3,5 km «sti» tvers over
Rondvatnet er OSM-way 781607225 — `highway=path`, `source=Strava heatmap`,
`fixme=resurvey`. En isrute noen har gått om vinteren, ærlig gjengitt av Lende.
Slikt rapporteres som advarsel og feiler ikke bygget, men tallet ligger i
fasiten, så en endring synes.

`CLAUDE.md` har fått en seksjon om arkitektur-gjeld og kjente duplikater. Den
finnes fordi to nesten identiske 3D-scener levde side om side i månedsvis uten
å bli oppdaget: en assistent som starter hver økt blind ser bare det oppgaven
tvinger fram, og gjeld som ikke er skrevet ned er gjeld ingen ser.

---

## 2026-08-11 — v5.7.0: Én 3D-visning, og kameraet kan løsne fra turen

POI-klikk virket ikke i 3D-visningen av en tur, og grunnen var to: turvisningen
hadde ingen trefftesting i det hele tatt (severdigheter var en tidslinje, ikke
klikkbare nåler), og selv om den hadde hatt det, skrev følge-riggen kameraet på
nytt hver frame — samme grunn til at utforskerens POI-klikk under en sti-tur var
en stille no-op. Løsningen er å slå de to nesten like scenene sammen til én:
`scene3d.js` med tre innganger (kartet, et trykk i stinettet, en planlagt rute),
og ett kamera med to tilstander. Spiller turen, følger kameraet den; står den
stille, er kameraet ditt — panorér, zoom, eller trykk på en nål så flyr det dit.
Play fester kameraet tilbake til turen og ARVER perspektivet du sto i
(`deriveFollowView` regner blikk-offsetet ut av kameraposen). Følg/Utforsk-
knappene er borte; de var en manuell bryter for noe avspillingen nå sier selv.

Turvisningen har med det fått nåler for severdighetene langs veien, filteret
som hører til, og klikkbare start-/mål-/vendepunkt- og P-nåler. Utforskerens
sti-turer har fått stigning og «tid igjen» (høydeprofilen måles langs kurven).
En planlagt rute kan ikke lenger byttes ut av et trykk i stinettet — den er
turen din, og et trykk sier det i stedet for å stille og rolig legge en annen.
POI-stopp langs turen er fortsatt valgfritt, nå på egen «Stopp»-knapp.

Testet i ekte nettleser (WebGL) i tillegg til enhetstestene: begge inngangene,
løsning og festing av kameraet, nåletrykk, kryssvalg og «Til ruta».

---

## 2026-08-11 — v5.6.3: «Del sti» virker — og heter det den deler

Delingsknappen i Stifinnerens følge-banner het «Del rundtur» også når turen var
en vanlig A→B-tur langs stien, og den gjorde ingenting: delefunksjonen krevde
vendepunkter, som bare en rundtur har, så et trykk falt rett ut i en tom return.
Knappen heter nå «Del sti» for A→B og «Del rundtur» for rundturen, og deler
turen med mål (dlat/dlon) — samme lenkeformat mottaker-siden og MCP-ens tur3dUrl
alltid har brukt. Param-byggingen er flyttet til `shareTourParams` i
tour3dLink.js, der begge turformene er testet, i stedet for å ligge håndskrevet
i MapView.

---

## 2026-08-11 — v5.6.2: 3D-turen stopper ikke på et lite brudd i stien

En påbegynt sightseeing-tur i 3D-utforskeren ble avblåst hver gang stinettet
hadde et brudd på tjue meter — og kartdata er full av dem, siden N50 og OSM ikke
slutter på samme meter. Ruteren broer bare slike hull når omveien er absurd, for
der er «gå rundt» et gyldig svar; en tur uten mål har ingenting å gå rundt til.
Vandringen leter derfor nå etter fortsettelsen innen 60 m i en kjegle framover
og hopper over bruddet. Turen ender fortsatt der stien faktisk slutter: i
kartutsnittets ytterkant, eller foran et ekte hinder — vann, hovedvei, jernbane,
bygning, stup eller for bratt terreng, samme regel ruteren bruker. Målt på
Vardåsen-kartet: snittturen vokste fra 2,7 til 3,4 km, og andelen turer som dør
under 500 m falt fra 41 til 24 av 200.

Samtidig starter 3D-visningen med Sti AV og Kurver PÅ — førsteinntrykket skal
være terrenget, ikke et rødt nett over alt. Med stinettet skjult starter et
trykk heller ingen tur; man skal ikke bli tatt med langs en sti man ikke ser,
og traff trykket likevel en sti, sier appen hvorfor. Den grønne kryss-boksen
nederst er strammet inn til innholdets bredde i stedet for å legge et teppe
over kartet.

---

## 2026-08-11 — v5.6.1: Hull-broen krysser ikke hovedvei, jernbane, hus eller elv

Terreng-regelen fra forrige versjon fanger stup, men en jernbane i flatt lende
er null prosent bratt. Hull-broen sjekker nå også om forbindelses-streken
KRYSSER noe en fotgjenger ikke bare går tvers over: motorvei, hovedvei,
jernbane, bygning, innsjø, tjern, sjø, bekk og upassérbart stup. Gjør den det,
er hullet et ekte hinder og omveien er svaret.

Utvalget er målt på Strykenåsen-kartet, ikke gjettet. Tett bebyggelse ble
vurdert og forkastet: det er areal-dekke, ikke et hinder — stier går gjennom
boligfelt hele tiden, og å ta den ville avvist trettito av hundreogtrettien
hull på feil grunnlag. Bygning er det ekte hinderet der. Gjerde er også utenfor,
siden gjerder krysses ved grinder og klyv, og Lende har bom som egen passérbar
barriere. Liten bekk stepper du over, og naturreservat er en juridisk grense,
ikke terreng.

Minstegrensen for hull som hinder-reglene i det hele tatt vurderer heter nå
gapObstacleMinM og deles av begge reglene. Den fanget en ekte falsk positiv:
et hull på ti centimeter der veilinja tilfeldigvis gikk imellom ble meldt som
en veikryssing. Det er ingen veikryssing, det er tegnerekkefølge.

På Strykenåsen-kartet avviser barriere-regelen seksten broer, og seksten av
førtifire brudd er nå merket med hva som faktisk står i veien — tolv hovedveier,
to jernbaner, to hus, en bekk og et stup. Rutene til Narverudgruvene er
uendret. Chatten bygger grafen med samme to regler, så tallene der fortsetter
å stemme med ruten kartet tegner.

---

## 2026-08-11 — v5.6.0: Hull-broen spør terrenget før den krysser

Hull-broen koblet stier på hver side av et hull uten å se på hva som ligger
imellom. Et hull på tretti meter kan være en sti som nesten når fram — eller
kanten av et stup. Nå sampler broen DEM-en langs hullet og nekter når terrenget
er brattere enn seksti prosent. Hellingen måles fra begge ender mot hvert
sample, ikke bare ende til ende, for et hull som starter og slutter i samme
høyde kan krysse en kløft, og den skal telle. Hull under åtte meter er unntatt:
der er hullet forenklings-støy, ikke en traversering, og en sti som ender to
meter fra en annen i en bratt li skal fortsatt kobles.

Mangler kartet høydedata — WCS blokkert av CORS, eller syntetisk DEM — faller
regelen bort og ruteren oppfører seg som før. I appen hentes DEM-en asynkront,
så Stifinneren bygger grafen på nytt når den lander og reberegner en rute som
alt vises. Det ville ellers vært mulig å få vist en rute over et stup bare
fordi høydedataene ikke hadde kommet ennå.

`finn_stinett_brudd` rapporterer nå hellingen for hvert brudd og skiller de to
tilfellene i klartekst: et brudd med slakt terreng er et hull i kartdataene som
kan tettes ved å heve toleransen, mens et brudd med bratt terreng er et ekte
hinder ruteren nekter med vilje. På Strykenåsen-kartet er tre av trettifem
brudd ekte hindre, og de gjenstående trettito har terreng under førti prosent
— altså er de trygge å tette. Rutene til Narverudgruvene er uendret; hullet der
er tolv komma ni meter over trettisju prosents helling.

---

## 2026-08-11 — v5.5.5: finn_stinett_brudd — ett kall i stedet for en times detektivarbeid

Å finne hullet bak Narverudgruvene-saken tok en time med engangsskript: bygg
kartet, bygg grafen, mål omvei mot luftlinje, finn stedene der forholdstallet
eksploderer. Det er nå et MCP-verktøy. `finn_stinett_brudd` lister steder der
en sti ender noen få meter fra en annen sti, men der ruteren må gå langt rundt
— eller ikke kommer fram i det hele tatt. Hvert treff gir hullets størrelse,
omveien det koster, forholdstallet mellom dem, koordinater for både stienden og
nærmeste sti, og hva som skulle til for å tette hullet. Poenget er at grafen
bygges med nøyaktig de samme opsjonene som ruteren bruker, så det verktøyet
melder er hull som faktisk står igjen etter alle reparasjonspassene. De
opsjonene bor nå ett sted, `RUTE_GRAF_OPTS` i routing.js, i stedet for som fem
kopier av samme objekt-literal.

Verktøyet fant en feil i forrige versjon med det samme. Hull-broen hoppet over
stiender som ligger under seks meter fra stien de skulle koble til, fordi
fotpunktet da snapper til selve stienden og koden tolket det som «ingen ny node
å splitte i». Men det er nettopp der krysset er — stienden skal tres inn i
kanten. To slike steder på Strykenåsen-kartet kostet halvannen til to
kilometer omvei for et hull på under en meter. Antall brudd på det kartet falt
fra 70 til 33 da den ble rettet.

---

## 2026-08-11 — v5.5.4: Stifinneren broer hull der stinettet er brutt i praksis

Stifinneren fant ingen fornuftig vei til Narverudgruvene i Strykenåsen: en
luftlinje på 676 meter ga ruteforslag på 14–18 kilometer, uansett hvor mange
via-punkter som ble lagt inn. Årsaken lå i grafbyggingen. Stien sørover fra
gruvene ender 12,9 meter fra hovedstien uten å møte den, og de to henger bare
sammen via en fem og en halv kilometer lang omvei. Dangle-broen tålte den gang
bare 12 meter, og komponent-broen holder seg med vilje unna stier som allerede
er formelt sammenhengende — så hullet ble stående, og ruteren sendte brukeren
rundt hele åsen. Kartet på skjermen viste tydelig at stien nesten når fram.

Grafen har fått en hull-bro som kobler en stiende inntil 30 meter fra en annen
sti, men bare når omveien i dagens graf er minst 25 ganger hullet og minst 500
meter — altså når nettet er brutt i praksis, ikke når stien bare svinger. En
U-formet sti får fortsatt ingen snarvei over åpningen, og en sti som går i bro
over en annen får fortsatt ikke noe falskt kryss. Forbindelsen legges som
«bro», så den prises som antatt kobling og teller ikke som kartlagt sti i
stinett-analysen. Målt på et 6 km kart over Strykenåsen og Konnerud falt
gruve-til-sti-sør fra 4965 til 598 meter og gruve-til-Langmyrdammen fra 5286
til 1884 meter, mens ruter uten hull i seg er uendret.

---

## 2026-08-10 — v5.5.3: Tekstene i 3D-raden overlever en 384 px-skjerm

Terskelen fra forrige versjon var satt til 400 piksler, og en Galaxy S22+ har
384 piksler bred viewport — altså skjulte den «Sti», «Kryss» og «Kurver»
nøyaktig på den telefonen de var ment for. Knappene er strammet for å kjøpe
plassen tekstene trenger: gapet mellom dem fra 6 til 4 piksler, litt mindre
sidepolstring og tettere mellom ikon og tekst. Målt på 384 piksler slutter
knapperaden nå på 311 med 17 piksler luft foran X-en, på én linje. Terskelen er
senket tilsvarende, så tekstene faller først bort under 379 piksler, der de
uansett ikke kan stå på én linje. Turvisningen har fått samme knappemål, så de
to 3D-modusene ser like ut når man bytter mellom dem.

---

## 2026-08-10 — v5.5.2: Sti-knappen i 3D får teksten sin

Etter at knapperaden ble venstrestilt er det ledig plass til høyre, og den
brukes nå på å skrive «Sti» ved siden av det s-formede ikonet — slik «Kryss» og
«Kurver» alt gjør. Et ikon aleine er ikke til å gjette, og av de tre togglene
var stinettet den eneste som ikke sa hva den gjorde. På skjermer smalere enn
400 piksler faller de tre tekstene bort igjen og knappene blir runde: der er
det ikke plass til fem merkelapper, og en knapperad som bryter til tre linjer
er verre enn tre ikoner.

---

## 2026-08-10 — v5.5.1: Knapperaden i 3D venstrestilles, og 3D-pin i begge ruteender

Topplinja i begge 3D-visningene var høyrestilt, så raden vokste mot venstre — og
med seks knapper i utforskeren falt den første, nåleknappen, delvis utenfor
skjermen på en smal telefon med buet kant (Galaxy S22+). Nå er knappene
venstrestilte med X-en aleine helt til høyre, gapet mellom dem er strammet inn
fra 8 til 6 piksler, og tekstknappene («Kryss», «Kurver») har litt mindre
sidepolstring. Det gir margin i begge ender istedenfor overløp i den ene.
Samtidig fikk den lille svarte «3D»-knappen som flyter over en valgt rute en
tvillling i målenden: før sto den bare ved startpunktet, så hadde man panorert
til andre enden av turen måtte man tilbake til starten for å komme inn i
3D-visningen. Ved rundtur er start og mål samme punkt, og der vises fortsatt
bare den ene.

---

## 2026-08-10 — v5.5.0: De to 3D-modusene får samme hjelp og samme filter

Navigering i 3D er gester, og gester er usynlige: én finger gjør én ting og to
fingre noe annet, og det er ikke til å gjette. Begge 3D-visningene har derfor
fått en «Info»-pille øverst til venstre som forklarer bevegelsene og kort hva
knappene i toppen gjør — minimert til en liten pille, og med finger-tekst på
berøringsskjerm og mus-tekst på desktop, så ingen leser om noe de ikke har.
Samtidig er de to modusene samkjørt: POI-filteret ligger nå i begge, på samme
linje til høyre og med samme lagrede valg (slår du av brukerminner i
utforskeren, er de av i turvisningen også), og tidsaksen man drar i for å hoppe
fram og tilbake finnes nå også i utforskerens sti-turer. For å holde
knappeflaten nede er kartnavnet fjernet fra turvisningens topplinje — det er
2D-kartet man kommer fra, og plassen brukes bedre av Info-pilla. Utforskeren
viser tre fakta-bokser mens man følger en sti (gått, igjen, høyde) i stedet for
turvisningens fem, siden en sti-tur verken har høydeprofil eller gangtid-anslag
å fylle de to siste med.

---

## 2026-08-10 — v5.4.0: Korte, isolerte stistumper luftes ut av 3D

Stinettet i 3D var strødd med små røde streker som ikke førte noe sted — en
femtimeters rest ved en snuplass, et fragment kartdataene har mistet
forbindelsen til. De er verken nyttige å se eller å trykke på.

Filteret måler HELE den sammenhengende komponenten et strekk tilhører, ikke
strekket for seg. Det er hele poenget: en åtti meter lang sidegren inn i en
lang sti blir stående, fordi komponenten den er del av er lang, mens et
tilsvarende strekk uten forbindelse forsvinner. Grensa er 500 meter samlet
komponentlengde. Dangle-broingen i graf-byggingen er beholdt, så en stump som
ender noen meter fra en annen sti — et T-kryss der forenklingen flyttet
krysspunktet — regnes som tilkoblet og består. På Asker-kartet forsvant 88 av
511 strekk, altså 11 av 401 km, på 49 millisekunder.

Analysen av stinettet er urørt: den skal fortsatt telle alt som finnes i
området og rapportere de korte fragmentene for seg.

En flakete test er også ute av veien, og den hadde to årsaker.
`createMapFlow.flow.test.js` mocket alle kildene sine bortsett fra
Turrutebasen og N50-stinettet, som ble lagt til flyten senere. De gjorde
dermed ekte nettkall som feilet, og retry-backoffen la variabel tid til en
test som ikke handler om stier i det hele tatt. Med dem mocket falt testen fra
fem sekunder til ett — men den feilet fortsatt i full suite. Grunnen er at de
to testene bygger et helt kart hver, og når vitest kjører filene i parallell
konkurrerer de om kjernene. Der var timeouten den ekte begrensningen, ikke
noe som skjulte en feil, så de to har fått tretti sekunder hver. Fem
suite-kjøringer på rad går nå grønt.

---

## 2026-08-10 — v5.3.1: 3D viser stinettet slik kartet gjør

Slår man av veier og bebyggelse i kartet for å rydde, og åpner 3D, møtte man
likevel et tett vev av brune og røde linjer over hele terrenget. Det var ikke
caching — teksturen bygges fra en klone av live-DOM-en, og der ligger
lag-avslåingen som inline `display: none`, så kartbildet på terrenget var helt
riktig hele tiden. Feilen satt i 3D-visningens eget stinett-lag: det leste
`[data-iso]`-gruppene rått ut av SVG-en og brydde seg ikke om at de var
skjult. På Asker-kartet ga det 511 linjer der kartet viste 276.

Uttrekket kan nå hoppe over skjulte lag, og 3D bruker det. Analysen av
stinettet skal fortsatt se alt som finnes i området, uansett hva som er slått
av i visningen, så den beholder gammel oppførsel — valget er eksplisitt hos
kalleren.

Knappenålene følger derimot fortsatt sitt eget filterpanel, ikke kartlagene.
Det er med vilje: panelet er der nettopp for å styre dem.

---

## 2026-08-10 — v5.3.0: Svart terreng etter dvale, og stjerner som var tåkelagt bort

To ekte feil i 3D-visningen, funnet ved bruk.

**Terrenget ble helt svart etter noen minutter i bakgrunnen.** Stiene og
himmelen sto igjen, og det var nettopp sporet: de bruker ingen tekstur.
Nettleseren frigjør backing-store for store lerret når appen ligger nede — et
4096²-lerret er 64 MB — og lerretet består, men innholdet er borte. three
laster teksturen opp på nytt fra den kilden etter et kontekst-tap, og en tom
kilde blir en gjennomsiktig tekstur: svart terreng. Kontekst-tap alene er
altså ikke problemet; det er tapt kilde-innhold. Nå kjenner visningen igjen et
tømt lerret (kart-SVG-en har dekkende bakgrunn, så et gyldig lerret er
ugjennomsiktig overalt) og rasteriserer kartet på nytt — både når konteksten
kommer tilbake og når appen kommer i forgrunnen. Nattmodus var dessuten helt
uten dekning før: gjenopprettingen rørte bare dag-teksturen, mens det er
natt-teksturen som ligger på terrenget da.

**Stjernene og månen var usynlige i mørk modus.** De respekterte scene-tåka,
og `makeFog` setter tåke-far til kartbredden × 2,6 — på et 8 km-kart er det
20 800, mens stjerneskallet ligger på 22 500 og månen på 20 500. Begge lå
utenfor tåka og ble malt i ren tåkefarge, altså borte. Himmelkuppelen slapp
unna fordi den bruker en egen shader uten fog-chunk; nå sier stjernene og
månen det samme eksplisitt.

I tillegg viser visningen hva den holder på med under bygging, og åpner på en
1024-tekstur som skjerpes til full oppløsning i bakgrunnen. Her er en måling
verdt å skrive ned, siden den avkreftet antakelsen bak arbeidet: det er
rasteriseringen av kart-SVG-en som koster (11 544 elementer, ~7 s i
programvare-render), ikke lerret-størrelsen — første `drawImage` rasteriserer,
resten leser fra cache. Forhåndsvisningen gjør derfor ikke åpningen raskere.
Den er beholdt fordi den halverer noe annet som betyr mer: 4 MB i stedet for
64 MB tekstur i det mest utsatte øyeblikket, altså mindre av det minnepresset
som tømmer lerretet i utgangspunktet. Dekodingen deles nå mellom de to
oppløsningene, så skjerpingen er bare en ny tegning og ikke en ny
rasterisering.

---

## 2026-08-10 — v5.2.3: Musa panorerer kartet

3D-visningene virket fine på mobil, men på desktop lot kameraposisjonen seg
ikke flytte — bare rotere. Grunnen var OrbitControls' standardoppsett:
venstre musetast roterer, og panorering ligger gjemt på høyre tast, der ingen
leter. For et kart er forventningen motsatt — man drar i kartet og kartet
flytter seg.

Venstre-drag panorerer nå, høyre-drag roterer, hjulet zoomer — i både
3D-utforskeren og turvisningens Utforsk-modus. Panoreringen går langs
bakkeplanet, ikke skjermplanet, så kartet glir under kameraet i stedet for å
drive opp i himmelen, og blikkpunktet klampes til utsnittet med litt margin
så man ikke kan panorere seg bort fra kartet. Touch-oppsettet er urørt —
mobil fungerer som før.

---

## 2026-08-10 — v5.2.2: GPS-nål med rippel, og farvel til retningskjegla

Retningskjegla på 2D-posisjonsprikken er fjernet. Den drev hit og dit når
man sto stille — og stille står man som oftest når kartet faktisk leses.
En retningsindikator som bare er pålitelig når man ikke trenger den, er
støy, ikke informasjon.

I 3D er posisjonsmarkøren gjort om til en knappenål med samme form som
POI-nålene — hvit stamme, kulehode — men hodet er sky-blått som 2D-prikken,
og ved foten går konsentriske rippel-ringer utover, 3D-svaret på 2D-prikkens
pulserende nøyaktighetsring. Ytterste rippel-radius er fortsatt
GPS-nøyaktigheten i ekte meter.

I utforskeren er nåla klikkbar: ett trykk flyr kameraet til der du står. Har
du forflyttet deg nylig — netto over 30 meter siste fem minutter — legges
kameraet bak posisjonen i bevegelsesretningen, så du ser terrenget du er på
vei inn i. Netto forflytning er valgt med vilje: enkeltfikser hopper flere
meter når man står i ro, men netto går mot null, og da skal kameraet ikke
late som om man er på vei noe sted. Står man stille, beholdes kameravinkelen
man alt har, som en ren innzooming.

---

## 2026-08-09 — v5.2.1: Du er også med i 3D

Har man posisjonering på når 3D åpnes, står man nå selv i terrenget — i både
turvisningen og utforskeren. Markøren snakker samme språk som 2D-kartets
posisjonsprikk: sky-blå kule med hvit kant, og en pulserende ring på bakken
som viser GPS-nøyaktigheten i ekte meter (klampet, så en dårlig fix i tett
skog ikke drukner terrenget). Kula har samme avstandsoverdrivelse som
knappenålene, så man finner seg selv også fra full oversikt. Posisjonen
oppdateres live mens visningen står åpen, og utenfor kartutsnittet skjules
markøren i stedet for å klistres til kanten.

Én detalj var lett å trå feil på: turvisningen kan utvide utsnittet når ruta
går utenfor kartflisa, og da forskyves hele koordinatrommet. GPS-posisjonen
forskyves nå med samme offset, så prikken står der du står — ikke 250 meter
utenfor. Markøren er én delt modul for begge visningene, i tråd med resten av
3D-arkitekturen: neste justering av den treffer begge samtidig.

---

## 2026-08-09 — v5.2.0: Stumper er ikke turmål, og turen venter på deg

Stinettet er fullt av korte blindveier — adkomststumper til parkeringsplasser,
snuplasser og hyttestikk. De hører hjemme i kartbildet og tegnes som før, men
i 3D-utforskeren var de støy: et kryssvalg som tilbyr en 60-meters stump er
ikke et valg, og en tur som starter i en slik stump er over før den begynner.
Nå holder utforskeren dem utenfor. En blindvei kortere enn 100 meter — målt
langs kjeden fram til nærmeste kryss — foreslås ikke som stibytte i kryss,
vinner aldri «rettest fram», og kan ikke starte en tur ved trykk. Et kryss
der eneste alternativ er en stump, meldes ikke som kryss i det hele tatt, så
krysspausen stopper heller ikke der. Er alt som gjenstår i et kryss stumper,
ender turen der. Blindveier på 100 meter eller mer regnes fortsatt som ekte
stier og oppfører seg som før.

Å trykke på en sti starter heller ikke avspillingen lenger. Kameraet glir inn
i følge-posisjonen ved stistart som før, men turen står stille til man trykker
play — og play-knappen pulserer rolig for å si «trykk meg». Det samme gjelder
i krysspausen. Brukere med redusert bevegelse i systeminnstillingene slipper
pulseringen.

Kryssvalgene skriver nå «til høyre» og «til venstre» i stedet for grader.
«Sti 90° av» var teknisk presist og praktisk ubrukelig — særlig når to grener
begge var 90° av, hver sin vei. Retningen regnes relativt til gangretningen,
og svinger over 100° merkes «skarpt», så to grener på samme side også kan
skilles.

---

## 2026-08-09 — v5.1.2: Kryss-knappen inn i raden, og død når stinettet er av

Gaffel-knappen som styrer krysspausen sto alene øverst til venstre. Nå ligger
den i samme knapperad som resten, med teksten «Kryss» ved siden av ikonet —
til venstre for «Kurver», slik at raden leses Pin · Sol/måne · Stier · Kryss ·
Kurver · Lukk. Én detalj er viktigere enn flyttingen: knappen deaktiveres når
stinettet er slått av. Å stoppe i kryss på stier man ikke ser gir ingen
mening, så motoren følger samme regel — pausen gjelder bare når «Stier» er på,
uansett hva Kryss-valget står i. Selve valget huskes som før, så skrur man
stinettet på igjen, er krysspausen tilbake slik man forlot den.

---

## 2026-08-09 — v5.1.1: Krysspause, tempo og tre småting fra første test

Første brukertest av 3D-utforskeren ga tre justeringer. Den viktigste gjaldt
stikryssene: valg-chipen dukket opp og forsvant igjen før man rakk å ta
stilling — ved 128× tempo varer et 150-metersvindu under et sekund. Løsningen
er en krysspause: turen stopper 25 meter før hvert stikryss, og står til man
velger en gren eller trykker play for å fortsette rett fram. Pausen styres av
en egen gaffel-knapp øverst til venstre (en pil som deler seg i to), er på som
standard, og valget huskes mellom økter. Hvert kryss pauser bare én gang, så
play etterpå betyr «rett fram» uten at samme kryss stopper turen på nytt.

Tempoet ble også utilgjengelig i praksis — turen langs en sti gikk i fast
128×. Nå ligger de samme tre trinnene som turvisningen bruker (64×, 128× og
256×) nede til høyre mens en tur pågår, og valget overlever både gren-bytte i
kryss og neste tur i samme økt.

Kartnavnet øverst til venstre er fjernet — det sto der uten å gjøre nytte, og
plassen trengtes til gaffel-knappen.

---

## 2026-08-09 — v5.1.0: Kartet i 3D, ikke bare turen

3D-visningen har vært låst til én planlagt tur siden den kom. Nå åpner den fra
snarvei-raden også, uten rute: hele kartet sett fra sentrum mot nord, i sakte
rotasjon til man tar over. Sporings-snarveien måtte vike for plassen — selve
sporingen er uendret og ligger som før i «Sporing»-fanen under innstillinger.

Det viktige valget ligger under overflaten. Terreng, karttekstur med aktivt
tema, himmel, natt og render-loopen er trukket ut i en delt kjerne som begge
modusene bygger på, i stedet for at utforskeren fikk sin egen kopi. Alle de
gamle 3D-testene går uendret gjennom, og det er nettopp kvitteringen: neste
gang terrenget eller himmelen forbedres, treffer det begge visningene uten at
noen må huske det.

Trykker man på en sti, bygges en tur av stinettet og mates rett inn i det
eksisterende turmaskineriet — samme rutekurve, samme avspilling, samme
følgekamera. Turen starter bort fra kameraet, altså framover i det man ser, og
i kryss vinner stien som går rettest fram. Det er regelen man selv følger når
man ikke har bestemt seg for noe annet, og den gjør at et tett stinett ikke
blir en dialog hver femtiende meter. Er to grener like rette, vinner den
tydeligste stitypen. Krysset meldes likevel i god tid, så man kan velge en
annen vei — da beholdes det man alt har gått, og turen fortsetter derfra.

POI-ene står som knappenåler i fargene de har i kartet. Kulturminne-fargene lå
to steder fra før, i kulturminne-laget og i symboliseringen, og en tredje kopi
til 3D ville betydd at lilla og grått kunne bety ulike ting i to visninger.
Begge leser nå fra én tabell, og en test vokter at ingen skriver hex-verdiene
tilbake inn i kildene. Nålene filtreres i to trinn: sammenfallende nåler slås
sammen én gang ved bygging, og resten går gjennom det samme
skjermrom-budsjettet som kartnavnene bruker — det er hysterese-stabilt, så
nålene slutter å blinke når kameraet beveger seg. Hva som vises styres fra et
minimerbart panel oppe til høyre, og valgene huskes.

---

## 2026-08-09 — v5.0.16: Stinettet er bakt, og MCP fikk lese det

Baken gikk gjennom alle femten fylker denne gangen: 179 706 km sti og traktorveg ligger nå som 208 fliser i repoet, 12 MB på disk. Rundt Trettekollen gir det 161 linjer i kartutsnittet, 44 av dem merkede — området der OSM ikke hadde noen sti i det hele tatt. Med det er stiløftet fullført, og Lende viser stinettet uten tilleggskart.

Underveis dukket det opp en feil verdt å skrive ned: MCP- og headless-bygde kart fikk null N50-stier, helt stille. Node sin `fetch` støtter ikke `file:`-URL-er — den svarer «not implemented... yet...» — og headless pekte nettopp på en fil-URL. Siden uthentingen aldri feiler hardt, så et kart uten stinettet nøyaktig ut som et kart der flisene ikke var bakt ennå. All fillesing går nå gjennom én funksjon som kalleren kan bytte ut, og headless leser flisene rett fra disk. Testen går gjennom hele lesekjeden med ekte fliser, så den fanger regresjonen.

Tallene i kommentarene er rettet mot den faktiske baken. Landsmålingen anslo 200 KB for største flis ut fra et utvalg; den ble 356 KB. Fortsatt godt innenfor, men anslag og målt resultat bør ikke stå og påstå det samme når de ikke gjør det. En test vokter nå størrelsen, så den ikke vokser stille forbi det mobilbrukeren tåler.

---

## 2026-08-09 — v5.0.15: Trøndelag skrives Trondelag

Første bake av stinettet kom gjennom tolv av femten fylker og stoppet på tre: Trøndelag, Østfold og Møre og Romsdal ga alle 404. Grunnen er triviell og selvforskyldt — Geonorge translittererer ø og å i filnavnene, og bake-scriptet erstattet bare mellomrom. Måleskriptet hadde løst dette for lenge siden med flere navnevarianter, men jeg gjenbrukte ikke logikken da jeg skrev baken.

Navnevariantene er nå en delt modul begge bruker, og bake-scriptet prøver dem i tur. En 404 betyr feil skrivemåte og går videre til neste kandidat; alt annet er en ekte feil som stopper.

Vakten oppførte seg som den skulle, og det er verdt å merke seg: tre fylker feilet, og da ble ingenting skrevet. Et stinett uten Trøndelag og Østfold ville sett komplett ut i kartet, og feilen ville først dukket opp den dagen noen gikk tur der. Det er nettopp derfor regelen er alt-eller-ingenting.

De tre fylkene har fått hver sin regresjonstest, så en variant som mangler blir fanget av testene i stedet for av en firemminutters CI-kjøring.

---

## 2026-08-09 — v5.0.14: Trettekollen får stien sin

N50-stinettet er nå koblet inn i kartet. Der Turrutebasen tok de merkede rutene, tar N50 resten — 179 706 km sti og traktorveg, som ligger som statiske fliser ved siden av appen og hentes over samme opprinnelse. Ingen proxy, ingen nøkler, ingen ny driftsflate, og service worker-en cacher flisene offline på kjøpet.

Pakkeformatet bærer merkingen. N50 har `rutemerking` som JA eller NEI per lenke, og det er nettopp skillet mellom ISOM 506 og 507 — samme skille Turrutebasen bruker. Det er pakket inn i høyeste bit av type-byten vi likevel skriver, så det koster ingenting. Traktorveg får 504, samme kode som OSM sin `highway=track`, fordi det er samme slags objekt.

Bake-scriptet laster ned alle fylkene, trekker ut sti og traktorveg fra `typeveg`, forenkler til tre meter, deler i fliser og skriver til `public/data/n50-sti/`. To detaljer er verdt å nevne. Flisene akkumuleres over alle fylker før noe skrives — ellers ville fylke nummer to overskrevet fylke nummer én i en flis som krysser fylkesgrensa. Og feiler ett eneste fylke, skrives ingenting: et halvt stinett ser komplett ut, og det er verre enn ingen endring. Workflowen kjøres manuelt, uten fast tidsplan; N50-stier er stabile data, og OSM er det som fanger opp nye stier raskt.

Uttynningen er trukket ut som delt modul. N50 legges oppå både OSM og Turrutebasen og overlapper begge kraftig, så uten filtrering ville hovedstiene blitt tegnet to og tre ganger med noen meters forskyvning. Underveis kom en feil fram som er verdt å notere: `travelLineGeometries` filtrerte bare på OSM sin `highway`, så Turrutebasens egne tagger falt utenfor og N50 ville tegnet de samme stiene på nytt. Den har nå en egen regresjonstest.

To feil til ble fanget av tester i stedet for av brukeren. `export { x } from …` binder ikke navnet lokalt, så turrutebasenFetcher sin egen bruk av uttynningen ble en ReferenceError ved kjøring — usynlig for enhetstestene, som importerer funksjonene direkte, men integrasjonstesten av kart-flyten tok den. Og klienten filtrerer linjer mot kartutsnittet med både verteks- og segmenttest, fordi en flis er større enn kartet og en lang rett strekning kan krysse utsnittet uten at noe punkt ligger inni.

Klienten feiler aldri hardt: er flisene ikke bakt ennå, eller er man offline, blir kartet som før. Utvikler-fanen viser hvor mange fliser som ble lest og hvor mange strekk som faktisk kom i tillegg etter uttynningen — null nye av mange linjer betyr at OSM allerede dekket området, ikke en feil.

---

## 2026-08-09 — v5.0.12: Landsmåling, ett fylke om gangen

Buskerud landet på 0,8 MB pakket. For å få landstallet må alle fylkene med, og da er spørsmålet hvordan. Å samle geometrien for hele Norge i minnet først ville blitt titalls millioner punkt-objekter uten grunn, for pakket størrelse er additiv: scriptet tar derfor ett fylke om gangen, måler det, kaster dataene og summerer tallene.

Én detalj er verdt å være presis på. Byte og punkter summeres, men flis-tallet må være unionen av flis-nøkler — nabofylker deler grensefliser, og å summere dem ville talt de samme flisene flere ganger. Største enkeltflis er tilsvarende et maksimum, ikke en sum. Fliser som krysser en fylkesgrense får derimot innhold fra begge sider talt hver for seg, så landstallet er en liten overestimering. Det er riktig retning når tallet skal brukes til å dimensjonere.

Format- og projeksjonsvalget er trukket ut så det gjøres per fylke. Det er ikke kosmetikk: Buskerud har verken GML eller SOSI, og et fylkes tilbud kan avvike fra det neste. Samme lærdom som ga fire tomme ordrer, nå håndhevet i koden i stedet for i hodet. Kandidat-URL-ene for landsdekkende fil gates dessuten på områdets egen type, ikke på kommandolinje-flagget, slik at landsmålingen ikke prøver Norge-URL-en én gang per fylke.

Summeringen og formatvalget er rene funksjoner med tester: at unionen av fliser regnes riktig, at største flis ikke blir en sum, at forenklingsnivåene holdes fra hverandre, og at Buskerud får FGDB og ikke GML.

---

## 2026-08-09 — v5.0.11: Feltet heter typeveg

Felt-histogrammet ga fasit på første forsøk. Sti ligger i `typeveg`, med små forbokstaver, og Buskerud alene har 17 568 sti-lenker og 8 531 traktorveger — mot en håndfull i OSM for samme område. Verdi-mønstrene traff riktig, så uttrekket gikk gjennom som det skulle.

Kjøringen krasjet likevel, på et sted som er pinlig enkelt: da jeg fjernet den gamle `STI_TYPER`-konstanten, ble én referanse til den stående igjen i utskriften av objtype-histogrammet. `node --check` validerer syntaks, ikke at navn finnes, så den slapp gjennom. Referansen er borte nå, og feilmeldingene peker på felt-histogrammene i stedet — de er den faktiske fasiten.

Histogrammet ga også to felt vi får bruk for når laget skal bygges: `rutemerking` med JA og NEI, og `vedlikeholdsansvarlig` der DNT står for 2 317 lenker i Buskerud. Det er nøyaktig skillet mellom ISOM 506 og 507, hentet fra dataene i stedet for gjettet. `gangOgSykkelveg` holdes utenfor, som i appen ellers.

---

## 2026-08-09 — v5.0.10: N50 har ingen «Sti»

Format-fiksen virket, og kjøringen kom helt gjennom for første gang: direkte nedlasting svarte 200, 165,7 MB på tretten sekunder, GDAL leste geodatabasen. URL-mønsteret jeg trodde var feil, hadde vært riktig hele tiden — det var formatet som ikke fantes for Buskerud, og GML-URL-en ga derfor 404. Ordre-API-et trengs ikke i det hele tatt.

Så avlivet kjøringen den siste antakelsen. N50 har ingen objekttype som heter «Sti»: av 89 839 features i `N50_Samferdsel_senterlinje` er 89 372 `Veglenke`, og resten Vegsperring, Bane og Stasjon. Sti skilles fra bilveg på et attributt, ikke på objekttypen — og jeg filtrerte på objekttypen.

I stedet for å gjette hvilket attributt det er, klassifiserer scriptet nå på verdien: en feature er sti hvis et hvilket som helst strengfelt har verdien «Sti», traktorveg ved «Traktorveg» eller «TraktorvegSti», barmarksløype ved «Barmarksløype». Mønstrene krever hele verdien, ikke delstreng, slik at «Stikkveg» ikke blir en sti. Samtidig logges verdi-histogram for alle lavkardinalitetsfelt, så neste kjøring viser svart på hvitt hvilket felt det faktisk var — og logges alltid, ikke bare ved feil.

Klassifiseringen er ren og testdekket: sti gjenkjennes uansett feltnavn, bilveg og baneinfrastruktur går fri, og delstreng-fellen er pinnet fast.

---

## 2026-08-09 — v5.0.9: Buskerud har ikke GML

Fire kjøringer på rad la inn en ordre som ble akseptert, fikk referansenummer og forble tom for alltid. Å logge hele område-objektet i stedet for et utdrag avslørte hvorfor på første forsøk: den globale formatlista — FGDB, GML, PostGIS, SOSI — er unionen over alle 373 områder. Per område er utvalget smalere. Buskerud tilbyr bare PostGIS og FGDB.

Vi bestilte GML. Geonorge svarte ikke «ugyldig kombinasjon», men tok imot ordren, ga den et referansenummer og lot den stå tom i det uendelige. Derfor så det ut som en treg kø i to kjøringer, og som et gåtefullt tomt skall i to til.

Formatet velges nå fra områdets egen liste, og projeksjonen fra det valgte formatets liste. FGDB foretrekkes fordi GDAL 3.8 leser File Geodatabase med den innebygde OpenFileGDB-driveren, uten ekstra avhengigheter; PostGIS er en SQL-dump som trenger en database og er siste utvei. Scriptet logger nå også hva som faktisk er tilgjengelig for det området det bestiller, så en tilsvarende mismatch blir synlig med én gang.

Lærdommen er verdt å skrive ned: en union presentert som en liste ser ut som et løfte om at alt i den er gyldig. Det var det ikke, og API-et sa ikke fra. Ordre-taket er samtidig hevet tilbake til ti minutter — nå som kombinasjonen er gyldig, er venting igjen meningsfull.

---

## 2026-08-09 — v5.0.8: Slutt å gjette, be tjenesten om fasit

Fjerde måle-kjøring bommet på alle direkte-URL-kandidatene og falt tilbake til ordre-API-et, som fortsatt svarte med tom fil-liste. To gjettinger på rad som ikke traff er ett signal om at framgangsmåten er feil, ikke bare detaljene.

Så jeg slutter å gjette. Det er én ting jeg aldri har sett på: capabilities' område-objekter logges bare som `type/code — name`, og resten av objektet har jeg antatt bort. Ordren returnerer `files: []` uten å kvittere for ordrelinja i det hele tatt, og den klart mest sannsynlige forklaringen er at område-, format- og projeksjons-objektene bærer nestede felt som ordrelinja må matche — felt jeg aldri har sett fordi jeg logget et utdrag. Nå skrives hele objektet ut for alle tre.

I tillegg kalles `can-download`, tjenesten capabilities peker på. Svarer den nei, er den tomme ordren ikke en feil i forespørselen vår, men en tilgangssperre — og da slutter vi å lete etter feil på vår side.

Ordre-fallbacken er samtidig kuttet til ett minutt. Den er bekreftet død to ganger; den skal bare rekke å vise at den fortsatt er det, ikke koste mer tid.

---

## 2026-08-09 — v5.0.7: Ordren blir aldri klar, så vi går utenom den

Tredje måle-kjøring ga endelig et rent svar, og det var ikke det jeg håpet på: Geonorges ordre-API er en blindvei for N50. 69 polle-runder over 12 minutter, byte-identisk svar hver eneste gang, og responsen kvitterer ikke for ordrelinja i det hele tatt — den echoer bare tilbake e-post og referansenummer. Ordren blir altså akseptert som et tomt skall og blir aldri klar. Det er ikke en kø som jobber seg gjennom, og mer venting hjelper ikke.

Kjøringen ga samtidig det vi trengte for å gå utenom. N50 Kartdata har uuid `ea192681-d039-42ec-b1bc-f3ce04c189ac`, datasettet tilbys i 373 områder på formen `fylke/33 — Buskerud`, og capabilities peker på en `can-download`-tjeneste. Geonorge publiserer åpne data som statiske filer under `/geonorge/Basisdata/`, og det er den veien vi nå prøver først: scriptet prober et sett kandidat-URL-er med HEAD, logger status for hver, og går rett på nedlasting når én svarer. Ordre-API-et står igjen som fallback med et kort tak på fire minutter — nok til å bekrefte at det fortsatt er dødt, ikke nok til å kaste bort en formiddag.

Vi kjenner ikke Geonorges nøyaktige normalisering av fylkesnavn i filnavnene, så scriptet prøver flere varianter: med og uten diakritikk, med understrek og sammenskrevet, og med samiske parallellnavn strippet bort («Nordland – Nordlánnda» blir «Nordland»). Den logikken er ren og eksportert, og nå dekket av tester — inkludert at Værøy blir Vaeroy, at Møre og Romsdal gir alle fire skrivemåtene, og at et enkelt navn som Buskerud ikke blåser opp settet med duplikater.

Underveis kom en bivirkning fram: scriptet kjørte hele nedlastings-flyten ved import, så testfila kollapset på `process.exit` før første test rakk å kjøre. Hovedblokken er nå gatet på at scriptet faktisk startes direkte.

---

## 2026-08-09 — v5.0.6: Et tidstak som ikke kan håndheves er ikke et tidstak

Andre måle-kjøring måtte avbrytes etter 50 minutter uten å ha gitt fra seg én linje diagnostikk — altså forbi sitt eget 45-minutters tak på ordre-klargjøringen. Årsaken er lærerik: ingen av `fetch`-kallene hadde timeout. Polle-loopen sjekker tiden MELLOM rundene, så en forespørsel som henger blokkerer inne i `await fetch` og taket blir aldri evaluert. Grensa fantes på papiret og var virkningsløs i praksis.

Nå har hvert eneste nettkall sin egen frist: 60 sekunder på JSON-kallene, 20 minutter på selve nedlastingen (stor fil, men aldri uten tak). Mekanismen er verifisert mot en TCP-server som aksepterer forbindelsen og så tier — den avbrytes på sekundet med `TimeoutError`, som feilhåndteringen oversetter til en lesbar melding.

Taket på ordre-klargjøringen er samtidig senket fra 45 til 12 minutter, og jobbens bakstopper fra 90 til 45. Et tak som er så langt at ingen orker å vente på det gir ingen diagnostikk; det gir bare en jobb noen må avbryte manuelt. Blir 12 minutter for kort, er det i seg selv funnet vi trenger, og da hever vi det bevisst. I samme slengen logges hele ordre-svaret hver sjette runde, ikke bare den første, så en status som endrer seg underveis blir synlig i stedet for å måtte gjettes i ettertid.

Til slutt en forberedelse på plan B: hele `_links`-lista fra capabilities skrives nå ut. For åpne datasett har Geonorge ofte en direkte nedlastingsrute ved siden av ordre-API-et, og finnes den for N50, slipper vi hele klargjørings-ventingen. Vi vet ikke ennå om den er der — derfor logges alt, og fasit leses ut av loggen i stedet for å gjettes.

---

## 2026-08-09 — v5.0.5: Geonorges ordre-API er asynkront

Første måle-kjøring i CI kom lenger enn ventet og stoppet på ett punkt: bestillingen ble akseptert, men svarte med tom fil-liste. Skriptet antok at nedlastingslenkene fulgte med i POST-svaret. Det gjør de ikke — Geonorge svarer med et referansenummer og en self-lenke, klargjør pakken i bakgrunnen, og filene dukker opp på `GET /api/order/{referanse}` etter hvert. Scriptet poller nå den lenken med romslig tak, tåler forbigående feil underveis, og venter på at hver fil faktisk har fått en nedlastingslenke før den går videre.

Kjøringen bekreftet samtidig resten av antakelsene, som var det den var til for: katalogsøket finner datasettet, capabilities gir områder på formen `fylke/33 — Buskerud`, formatene er FGDB, GML, PostGIS og SOSI, og projeksjonene 25832/25833/25835. Alt dette var gjetninger skrevet i blinde fra en sandkasse uten tilgang til tjenesten, og de holdt.

Det som fortsatt er ubekreftet er hva objekttypene i N50 Samferdsel faktisk heter — `Sti`, `TraktorvegSti` og resten er fremdeles kvalifisert gjetning. Histogrammet scriptet skriver ut vil avsløre dem så snart en nedlasting kommer helt gjennom, og da rettes lista etter fasit i stedet for etter hukommelse.

---

## 2026-08-09 — v5.0.4: Måleverktøy og pakkeformat for N50-stiene

Turrutebasen (v5.0.2) tok en del av hullet, men ikke stien over Trettekollen. Den ligger i N50 Samferdsel, som ikke har noen live WFS — et systematisk søk gjennom Geonorges WFS-applikasjoner bekrefter at N50-vektortjenesten er borte for godt. Dataene må derfor bakes én gang og serveres selv, og da er størrelsen alt: den avgjør om stiene kan ligge som statiske fliser ved siden av appen, eller trenger egen lagring bak proxy-workeren.

Derfor måler vi før vi velger. Dette er ikke selve løftet, men grunnlaget for å ta det riktige arkitekturvalget.

Pakkeformatet er den ekte delen. GeoJSON er sløsing for et stinett: koordinatparet «[10.080351,59.839867]» er 22 tegn, mens samme punkt er et par byte når det kvantiseres til ~1 m, deltakodes mot forrige punkt og varint-pakkes. Målt på syntetiske linjer lander det på 2,06 byte per punkt før gzip, altså over 5× mindre enn GeoJSON. Kvantiseringen til 1e-5 grader er usynlig i praksis: det er ~1,1 m, mens N50 er 1:50 000 der en meter er 0,02 mm på papiret. Formatet deler linjene i fliser på 0,5° × 1,0°, og segmenter som krysser en flisgrense legges i begge nabofliser så det aldri blir en glipe i skjøten når appen tegner to fliser side om side.

Måleskriptet laster ned N50 fra Geonorge, trekker ut sti- og traktorveg-geometrien med GDAL, og rapporterer pakket størrelse ved fem forenklingsnivåer — inkludert største enkeltflis, som er det appen faktisk laster per rute. Det publiserer ingenting.

En ærlig merknad om modenhet: utviklings-sandkassa når ikke nedlasting.geonorge.no, så Geonorges nedlastings-API og N50s objekttype-navn er IKKE verifisert mot ekte tjeneste. Skriptet er derfor skrevet påfallende pratsomt — det logger hva det finner i hvert trinn og dumper hele svaret ved feil, slik at første CI-kjøring blir like mye en kartlegging av API-et som en måling. Feilstien er verifisert: mot den blokkerte verten navngir den både verten og svaret. Pakkeformatet er derimot fullt dekket av tester, inkludert rundtur, kvantiseringspresisjon, korrupt input og skjøtene mellom fliser.

---

## 2026-08-09 — v5.0.3: Meta-hvitelisten spiste diagnose-feltene igjen

Brukeren kjørte v5.0.2 og fikk likevel «ingen status — kartet er bygd før v5.0.2» i Utvikler-fanen. Kartet var ikke gammelt; feltet ble strippet ved lasting. `useMapLoadPipeline` bygger MapViews `meta` fra SVG-ens `data-meta` gjennom en eksplisitt hviteliste, og `turruteStatus` ble aldri lagt til der da Turrutebasen kom. Kommentaren rett over hvitelisten advarte mot nøyaktig dette — den ble skrevet da `appVersion` og `nveInnsjoStatus` forsvant på samme måte i v1.0.45/47 — men en kommentar er ikke en vaktpost.

Under opprydningen viste det seg at feilen hadde skjedd én gang til, ubemerket. `tetthet` og `detaljNivaa` ble innført med tetthets-automatikken i v5.0.0 og heller aldri lagt inn i hvitelisten, så hele tetthets-linja i Utvikler-fanen (`915 /km² · svært tett → sparsom · bredde 8 → 6 km`) har vært tom på alle kart siden den ble laget. Begge feltene er nå med.

Symptomet er lumsk fordi det ser ut som et dataproblem og ikke en kodefeil: kartet er nybygget, appen er oppdatert, og fanen sier likevel «bygd med eldre versjon». Merk at kart bygget med v5.0.2 ikke trenger ombygging — feltet har ligget i `data-meta` hele tiden, det var bare lesingen som kastet det.

Derfor er hvitelisten nå trukket ut som en ren funksjon, `metaFromSvgMeta`, med en test som fanger den neste forglemmelsen automatisk: hvert felt `buildSvg` faktisk sender må enten være med i resultatet eller stå oppført i `META_BEVISST_UTELATT`, og feilmeldingen navngir feltet som mangler. En andre test holder utelatelses-lista ærlig, så et felt ikke kan gjemme seg der etter at det er fjernet fra `buildSvg`. Vaktposten er verifisert ved å fjerne `turruteStatus` igjen og se testen falle.

---

## 2026-08-09 — v5.0.2: Merkede fotruter fra Turrutebasen, og en chat som forstår «gå en tur fra A til B»

Utgangspunktet var en tur mellom Lelangen og Haratjern, opp om Trettekollen (608 moh, Drammens høyeste punkt). UT.no viser en sti der; Lende viste ingenting. Målingen forklarer hvorfor: OSM har 31 linjer i utsnittet, men den nærmeste ligger 478 m fra toppen — det går rett og slett ingen sti til Trettekollen i OSM. Overpass-spørringen vår var ikke problemet; den henter allerede `path`, `track`, `bridleway` og `steps`. Stien finnes derimot i Kartverkets N50 Samferdsel «Sti», som er det UT.no sitt bakgrunnskart tegner, og som ikke har noen live vektor-WFS.

Det vi derimot kan hente live, er Turrutebasen — Kartverkets «Tur- og friluftsruter». WFS-en svarer per bbox med `Access-Control-Allow-Origin: *`, altså CORS-trygg fra GitHub Pages, i motsetning til Sjøkart- og N50-tjenestene. Merkede fotruter hentes nå parallelt med Overpass og legges inn som ISOM 506 når ruta er merket og 507 når den ikke er det — bevisst ikke 505, siden dette er en rute-trasé og ikke nødvendigvis et tydelig tråkk. Kodene er allerede routbare, så rutene kan brukes av Stifinneren.

Uttynningen er det som gjør laget brukbart. 72 % av Turrutebasen ligger oppå stier vi allerede tegner, og uten filtrering ville hver merket rute blitt tegnet to ganger med et par meters forskyvning — en dobbel, uskarp strek langs alle hovedstiene. Ruter som følger en eksisterende ferdselslinje nærmere enn 30 m fjernes derfor, delvis overlappende ruter deles og bare de nye partiene beholdes, og biter kortere enn 60 m droppes så det ikke blir konfetti. Begge sider densifiseres til 10 m før sammenligningen, ellers ville en OSM-way med to fjerne punkter sett ut som fravær av sti. I Trettekollen-utsnittet gir dette 4 nye strekk på 2,6 km av 10,8 km hentet rute. Turrutebasen fyller altså en del av hullet, men den løser ikke Trettekollen — nærmeste nye strekk ligger fortsatt 1,4 km unna toppen. Det krever N50 Sti, som blir et eget løft.

Chatten fikk to nye regler etter en samtale der den bommet tre ganger på rad på en helt entydig bestilling. «Gå en tur fra lelangen til haratjern» ga først tilbud om å søke på nett etter «Lenglangen» — et navn ingen hadde skrevet — så tilbud om å MERKE stedet i stedet for å gå turen, og til slutt at det ikke fantes stier der. Verktøyet den skulle brukt, `foreslaa_tur`, har ligget der hele tiden. Nå står det eksplisitt at «fra X til Y» er en ferdig bestilling som skal utføres med én gang, uten å spørre om lov, uten nettsøk og uten å tilby merking i stedet; og at stedsnavn skal sendes videre ordrett, aldri omskrives fordi de virker ukjente. Merke-regelen viker nå for en tur-bestilling. Det siste svaret i den samtalen var forresten datamessig riktig — nærmeste OSM-linje til Haratjern er ~346 m — så den delen var ærlig, den kom bare etter to bom.

---

## 2026-08-05 — v5.0.1: Chatten kvitterer ikke lenger for handlinger som ikke skjedde

To løgner i samme samtale, begge av klassen «modellen skriver at den har gjort noe». Først «Turen fra Sørenga til Maridalsvannet er tegnet inn i kartet» — men bare den røde og den grønne markøren kom fram, ingen strek. Så «Jeg åpner «Nytt turkart» med Hurum i Asker som senter», uten at det ble opprettet noe kart i det hele tatt; chatten ble stående åpen, og ingenting hadde skjedd. Vaktene fra v4.8.3 og v4.8.9 så ingen av dem, og grunnen er den samme i begge tilfellene: de krevde at svaret inneholdt TALL. Kravet kom av at tall-detektoren alene var altfor grov og spiste ærlige stinett-svar, men bivirkningen var at en påstand uten tall gikk rett igjennom — og det var nettopp den formen som dukket opp her.

Tur-vakten krever ikke lenger tall. `paastaarTegnetTur` er smal nok alene (rute-ord pluss et fullført-verb, med tilbud eksplisitt unntatt), så nå fanges «er tegnet inn» enten det står tall i setningen eller ikke. To presiseringer følger med. For det første: når turverktøyet HAR kjørt, men uten forhåndsberegnet rute, har det bare navigert — ruten regnes ut i kartvisningen etterpå og kan feile der, som den gjorde her. Enhver påstand om at turen er ferdig tegnet byttes derfor ut med den deterministiske teksten, som bare lover det vi vet: at kartet åpnes og ruten beregnes nå. For det andre: vakten står av når kartet faktisk HAR en tegnet tur (`context.aktivTur`), slik at «turen er tegnet inn» fortsatt er et gyldig svar på et oppfølgingsspørsmål.

Den andre løgnen fikk sin egen vakt. Bare `foreslaa_nytt_kart` og `lag_kart` kan opprette et kart eller åpne byggeskjemaet, og begge navigerer bort og lukker chatten — så påstår svaret at et nytt kart er på vei uten at ett av dem har svart ok, er det usant per konstruksjon. Underveis ble en felle avdekket som er verdt å merke seg: JavaScripts `\b` i regulære uttrykk er ASCII-basert, så æ, ø og å teller som ikke-ord-tegn. `/\båpnet\b/` matcher derfor ALDRI « åpnet» — mellomrom og «å» er begge non-word, og da finnes det ingen ordgrense mellom dem. Første utgave av vakten slapp av den grunn gjennom både «Jeg åpner «Nytt turkart» …» og «Byggeskjemaet er åpnet». Ordmatchingen bruker nå `\p{L}`, som kjenner hele alfabetet.

Til slutt to linjer i system-prompten, siden vaktene er et nett og ikke en kur. Den ene forbyr å skrive at en tur er tegnet, et kart opprettet eller en innstilling endret uten ok fra verktøyet som gjør det. Den andre retter noe brukeren så i samme samtale: modellen forsto ikke «Hurumlandet» og ba gjentatte ganger brukeren om å søke opp stedet selv — enda den har `sok_sted` og `sok_i_kartet`. Nå skal den søke selv, og si hva den søkte på hvis navnet måtte tolkes.

---

## 2026-08-05 — v5.0.0: Kartet tilpasser seg datamengden i området

Et 8 km standardkart var 448 KB i Lierne og 5,2 MB i Oslo sentrum — samme innstilling, elleve ganger så mye data, og lagging på mobil i byen. Målingen som satte retningen var likevel en overraskelse: 79 % av filen er `d=`-koordinater, og det suverent største enkeltlaget er `bymasse` (ISOM 522) med 32 % — i Oslo én path med 126 151 punkter. Bymassen bygges som union av akse-justerte, buffer-de bygnings-bbox-er, og unionen av tusenvis av rektangler gir en trappelinje med et hjørne for hver kant-krysning. Trinnene er 1–15 m, altså 0,1–1,5 mm ved 1:10 000, og renderes som en rett strek uansett. Den detaljen er ren kostnad, så den er borte nå: DP-forenkling på 3 m (samme toleranse vegetasjonsgrensene bruker), 200 m² minsteareal som fjerner slivers og mikro-hull, og heltalls-koordinater — flaten har verken strek eller mønster som kan avsløre avrundingen. Det alene tar Oslo fra 5 166 til 4 178 KB og Vardåsen fra 2 711 til 2 224 KB, uten at ett element forsvinner. Bygninger var forresten aldri problemet: laget er 2,1 % av filen.

Oppå det kommer selve automatikken, i to trinn der arealet brukeren ba om er det siste vi gir opp. En billig Overpass-sondering (`out count`, ingen geometri, noen hundre byte) måler datatettheten FØR hentingen starter, og en vektet indeks — bygninger billig, punktsymboler og navn dyrt, fordi hvert av dem blir sin egen DOM-node — plasserer stedet: Lierne 4, Vardåsen 255, Asker 252, Oslo sentrum 915 kostnadsenheter per km². Trinn 1 velger det letteste detaljnivået som holder budsjettet: tette punktlag klynges hardere (bom og bro tynnes for første gang — 1 519 og 845 av dem i Oslo, mot 1 og 1 i Lierne), og støy på et turkart i by droppes (kraftlinjer, `highway=service`-innkjørsler, bygningsnavn, grend-navn, dybdepunkt). Først hvis selv det letteste nivået sprekker, klampes bredden. Oslo 8 km ender dermed på 1 756 KB og 6 km, mot 5 166 KB og 8 km — og **Vardåsen og Lierne beholder full detalj og full bredde**, som er hele poenget: automatikken skal ikke røre områder som oppleves greie i dag. En enhetstest holder «full» innholdsmessig identisk med å ikke ha reglene i det hele tatt, og feiler sonderingen (nett nede), bygges kartet akkurat som før.

Forutsigbarheten ligger i at grensen er synlig og kan overstyres. «Flere valg» sonderer stedet og markerer sonen over anbefalt bredde på slideren med en begrunnelse («Svært tett område — anbefalt inntil 6 km»), men sperrer ingenting: har du sett taket og valgt bredde selv, respekteres valget, og bare detaljnivået justeres. Snarvei-flyten (søk/GPS/«Bygg om») bruker en lagret preferanse på et sted du ikke har vurdert, og får begge trinnene. Utvikler-fanen viser hva som faktisk skjedde («915 /km² · svært tett → sparsom · bredde 8 → 6 km»), MCP-ens `bygg_kart` rapporterer det samme i `tetthetJustert`, og reglene er delt mellom app og MCP i én modul, som ekvidistanse-reglene. Tersklene er kalibrert mot fire ekte områder med `scripts/kalibrer-tetthet.mjs`, som ligger i repoet for å kunne kjøres om igjen.

Til slutt Sjøkart-feilen som dukket opp i samme feilsøking: «wfs.dybdedata app:Lanterne · network-or-cors: Failed to fetch» var ikke CORS. Koden har siden v7.1.9 hatt kommentaren om at lanterner ikke finnes i wfs.dybdedata, men spurte likevel — mot alle endepunkter. Geonorge svarer med en ServiceException uten CORS-header, nettleseren avviser før koden ser status, og feilen ble stemplet `network-or-cors`. Kategorier er nå knyttet til endepunktene de faktisk finnes på, så den permanente feillinja er borte. Tre relaterte fikser fulgte: de elleve kategoriene ble fyrt av samtidig mot samme origin (nettleseren tillater seks), som forklarer hvorfor Sjøkart-feil var *sporadiske* — nå kjøres fire i gangen; `signal` sendes inn, så avbrutt bygging ikke lenger etterlater levende requests som okkuperer tilkoblinger; og `COUNT=5000` uten paginering kunne kutte stille, så statusen sier nå «TRUNKERT» med tallene i stedet for et blankt «OK».

---

## 2026-08-05 — v4.8.12: En elv er ikke en innsjø

Rangeringen fra v4.8.11 gjorde jobben sin, men vinneren i Stormoen ble «Innsjø uten navn (~3,4 km²)» — som er Drammenselva. En bred elv mappes i OSM som `natural=water` + `water=river`, og classifyToIsom gir alt ferskvann som ikke er salt kode 301 «Innsjø». Visuelt er det helt riktig, blått er blått, og ISOM har ingen egen arealkode for elveflate — men semantisk het elva altså innsjø, både i søkeindeksen og for chatten. Elveflater merkes nå `data-vanntype="elv"` i SVG-en (samme predikat som alt hindret N50/NVE fra å undertrykke dem), søket kaller dem «Elveflate uten navn» i stedet, og de holdes utenfor rangeringen av innsjøer — svaret sier hvor mange som ble holdt utenfor, så det ikke ser ut som en feil. Kartet ser identisk ut; merkelappen er det eneste nye. Kart bygget før denne versjonen må bygges på nytt for at elva skal slutte å telle som innsjø — merkelappen skrives ved bygging.

---

## 2026-08-05 — v4.8.11: «Den største innsjøen» er nå faktisk den største

«Største innsjø i kartet» ga Andedammen — omtrent det minste vannet i Stormoen-kartet. Årsaken var at kartsøkets vann-oversikt sorterer navngitte treff alfabetisk, og navngitte vann manglet areal i søkeindeksen helt: bare de navnløse polygonene fikk beregnet flate. Chatten hadde altså ingen størrelse å rangere på, leste rad 1 av en alfabetisk liste, og «A» vant. Nå leses arealet rett fra polygon-geometrien for navngitte vann også (største ring, så øyer og hull ikke blåser tallet opp), oversikten chatten får er sortert på ekte kvadratmeter med største først, og et superlativ tolkes som en rangering i stedet for som et stedsnavn: «marker den største innsjøen» rangerer kartets vann på areal, «høyeste topp» rangerer på moh, mens «Andedammen» fortsatt er et navneoppslag. Svaret sier hvilket sted som vant og hvor mange det ble målt mot, så feilen ikke kan gjenta seg usett.

---

## 2026-08-05 — v4.8.10: Chatten kan merke steder i kartet — på ordentlig

«Kan du merke det» ble besvart med «Vannet Bijjie Gaajsjaevrie er merket i kartet. Koordinater: 64.578764, 13.221365.» — men ingenting var merket. Chatten hadde ikke noe verktøy for markering, så modellen fant på at den hadde gjort det og dumpet koordinatene den satt igjen med fra søket. Nå finnes verktøyet: `merk_i_kartet` setter den rosa, blinkende ringen gjennom akkurat samme kode som når du velger et treff i søkefeltet — navne-LOD-en låses opp, utsnittet panner dit, og ringen pulserer. Oppgi bare stedsnavnet; appen slår det opp i kartets egne navn, søker naboflisene i mosaikken også, og åpner den flisen stedet ligger i om nødvendig. «Fjern markeringen» virker like godt, og modellen tilbyr merking selv etter at den har navngitt et sted. Bekreftelsen skrives deterministisk, så koordinat-dumpen er borte — og påstår modellen merking uten at verktøyet kjørte, blir svaret ærlig i stedet.

---

## 2026-08-05 — v4.8.9: Stinett-svaret får beholde tallene sine

Vakten mot oppdiktede turtall fra v4.8.3 var for grovmasket: den byttet ut ethvert svar som inneholdt et tall med «Jeg fikk ikke tegnet turen, så jeg har ingen tall å gi deg» når chatten ikke hadde sendt en tur til kartet i samme runde. Det rammet nettopp de svarene som var ærlige og korrekte — «Hvor mange kilometer sti i kartet» kjørte stinett-analysen, fikk ekte tall tilbake, og fikk dem kastet på vei ut, uansett hvor mange ganger brukeren spurte. Høyder, kartstørrelser og andre tallsvar gikk samme vei. Vakten krever nå BÅDE tall og en påstand om at turen faktisk er tegnet inn (vurdert setning for setning, så tilbudet «si fra hvis du vil ha turen tegnet inn» ikke gjør hele svaret til en løgn), og den holder seg unna svar der en fersk stinett-analyse ligger til grunn.

---

## 2026-08-03 — v4.8.8: Målingen er inne — api.ra.no er nede, og deployen skal ikke velte av det

Røyktesten i v4.8.7 gjorde jobben sin: fra CI, med rent nett, svarte `api.ra.no` vekselvis 404 og 502 gjennom tolv forsøk. Det avkrefter både CORS og mobilnettet — tjenesten selv er ustabil eller på vei ned. Kulturminne-laget viser `(!)` til Riksantikvaren er tilbake, og ingenting på klient-siden kan endre det.

Men røyktesten hadde to feil, og begge er rettet. Den **feilet hele deployen** når en tredjepart var nede, noe som ville blokkert enhver framtidig endring i Workeren så lenge `api.ra.no` er ute. Kulturminne-steget rapporterer nå utfallet som warnings og lar jobben gå videre; NVE-ruta og «er det vår worker som svarer»-sjekken feiler fortsatt hardt, for de er våre.

Den andre feilen var at meldingen «Kunne ikke nå api.ra.no (502 fra Workeren)» var direkte gal. 502-en kom *fra* `api.ra.no`, som selv ligger bak Cloudflare og returnerer feilsider som ligner Workerens egne — kroppen var Cloudflares `error code: 502`, ikke vår norske tekst. Workeren skiller nå de to: får den ikke opp forbindelse i det hele tatt svarer den **599** med `X-Lende-Upstream: unreachable`, mens en speilet feil får opphavets status og `X-Lende-Upstream: <status>`. Årsakene er helt ulike og skal ikke se like ut.

Samtidig var 404-sjekken i røyktesten ikke diagnostisk: Cloudflare gir sin egen 404 for et workers.dev-navn uten worker, og den er ikke til å skille fra vår på statuskode alene. Den sjekker nå at CORS-headeren er med, som bare vår kode setter.

Verdt å merke: `wrangler deploy` lyktes hele veien i v4.8.7 — Workeren ble opprettet, secreten lastet opp og `workers_dev` slått på. Det var bare røyktesten som konkluderte feil.

---

## 2026-08-03 — v4.8.7: Kulturminner går via proxyen, som nå deployer seg selv

Diagnostikken fra v4.8.6 svarte: Håøya ga **«Kulturminner (!)»**, altså at ingen side kunne hentes i det hele tatt. Utropstegnet skiller ikke nedetid, endret path, mobilnett eller CORS — så kulturminne-hentingen går nå via Cloudflare-proxyen, som dekker alle fire. En tidligere kommentar i `kulturminneFetcher.js` slo fast at CORS var verifisert (`access-control-allow-origin: *`); det kan ha vært sant da, men holdt ikke, og et CORS-avvist `fetch` ser ut som en helt vanlig nettfeil fra JavaScript.

Proxyen er den eksisterende NVE-Workeren, ikke en ny: ruting på path, `/api/v1/Stations|Observations` → HydAPI og `/brukerminner/*` → `api.ra.no`, alt annet 404. Rutene er uavhengige — `NVE_HYDAPI_KEY` sjekkes kun på NVE-ruta, så en manglende nøkkel stopper ikke kulturminner og omvendt. Siden den nå speiler mer enn NVE, er den døpt om fra `lende-nve-proxy` til `lende-proxy`, og mappa fra `cloudflare/nve-proxy/` til `cloudflare/proxy/`. Eldre CHANGELOG-poster bruker det gamle navnet.

To detaljer som måtte løses. OGC API Features paginerer med **absolutte** `links[rel=next]`-URL-er mot `api.ra.no`, og klienten følger dem — uten omskriving hadde side 1 gått via proxyen og side 2 rett til opphavet, altså feilet igjen. Workeren skriver derfor om `links[].href`, men bare dem: bilde-URL-er og `linkkulturminnesok` skal peke dit de peker. Og opphavets statuskode speiles i stedet for å bli maskert som 502, så en 404 fortsatt leses som «endepunktet er flyttet». Svar caches i ett døgn — datasettet er brukerregistrerte kulturminner som endrer seg over dager, og cachen er det som faktisk fjerner mobil-timeoutene som bakte 0 kulturminner inn i kartene.

Viktigst for vedlikeholdet: Workeren har fått **egen deploy-workflow** (`deploy-proxy.yml`), slik `ai-worker` og `mcp-worker` alt hadde. Den ble tidligere satt ut ved å lime kode inn i Cloudflare-dashbordet — tungt når man jobber fra mobil, og nødvendig på nytt ved hvert navnebytte. Nå er git push eneste steg, og NVE-nøkkelen bor i GitHub-secreten `NVE_HYDAPI_KEY` i stedet for å måtte tastes inn manuelt. Røyktesten sjekker at ukjente stier gir 404, at NVE-ruta svarer, og at kulturminne-ruta slår opp Håøya — og skriver utfallet som en notice i loggen. Det siste er selve målingen vi ikke fikk gjort fra sandkasse eller mobil, siden CI har full nettverkstilgang: står det `numberMatched > 0`, var feilen CORS eller mobilnettet; står det 0, har Håøya rett og slett ingen brukerminner.

---

## 2026-08-03 — v4.8.6: Kulturminne-badgen slutter å lyve om hva den vet

«Kulturminner (0)» på Håøya leste som om funksjonen var fjernet fra appen. Den var ikke det — laget, det rektangulære tempelfasade-symbolet, detalj-skuffen og en live runtime-fallback ligger alle der de skal. Problemet var at badgen ikke kunne skille tre helt ulike utfall, og viste «(0)» for alle: at kartet ble bygget uten innbakte ikoner (bygge-tids-hentingen glipper rutinemessig på mobil), at tjenesten svarte og området faktisk er tomt, og at hentingen feilet.

Roten satt i `kulturminneFetcher.js`: `safeFetchJson` svelger enhver feil og gir `null`, så `fetchKulturminner` returnerte `[]` både for et tomt område og for en død tjeneste. Ny `fetchKulturminnerMedStatus()` returnerer `{ items, status, truncated }` der status er `ok`, `feilet`, `avbrutt` eller `ugyldig-bbox` — «svarte tjenesten i det hele tatt» avgjøres av om vi fikk minst én side. `fetchKulturminner` er beholdt som en tynn wrapper, så bygge-flyten er urørt.

Badgen har nå tre tegn for tre utfall: `(–)` betyr «ikke hentet ennå», `(0)` at tjenesten svarte og området er tomt, og `(!)` i ravgult at hentingen feilet — med forklarende tooltip på alle tre. Antallet innbakte ikoner settes til `null` framfor `0` når kartet ikke har noen, siden runtime-fallbacken kan fylle det inn etterpå.

Verdt å vite: feil-tilstanden bruker opp til ~38 sekunder på å slå inn, fordi hentingen prøver tre ganger med 12 s timeout og 600 ms backoff. Den tålmodigheten er tilsiktet — et enkelt timeout ved bygging bakte tidligere 0 kulturminner inn i kartet — men det betyr at `(–)` kan stå en stund på dårlig nett før den blir `(!)`.

Ingen endring i hva som hentes eller vises. Dette gjør bare appen ærlig om hva den vet, så neste kartlast på Håøya svarer på om tjenesten er nede eller om øya rett og slett ikke har registrerte brukerminner.

---

## 2026-08-03 — v4.8.5: 3D-visningen ser utover landskapet, og natthimmelen får måne

Slo man på POI etter at avspillingen var ferdig, spilte visningen seg gjennom hele severdighets-lista mens posisjonen låg på mål — kameraet rammet inn et sted, returnerte til punkt B, rammet inn neste. Årsaken var at direktørens peker-indeks aldri hadde flyttet seg: `tick()` returnerer før den avanserer når POI er avslått, så indeksen sto på 0 gjennom hele turen. Nå gjør to ting det umulig. Direktøren synkes til faktisk posisjon når POI slås på, så bare severdigheter man ennå ikke har passert kan utløses — slås POI på midt i turen, gjelder det resten av den. Og direktøren kjører bare mens turen faktisk spiller, så en pauset eller fullført visning trigger ingenting. Tar turen slutt midt i et POI-stopp, avsluttes holdet så kortet ikke står igjen. Scrubbing viser POI-kort som før, via sin egen vei.

Følg-kameraet ligger nå mye lenger unna: 420 m bak og 260 m opp mot 220/140, altså rundt 490 m fra turpunktet mot 260 før. Poenget er å se UTOVER landskapet med posisjonen og av og til mål-nåla i bildet, i stedet for å ligge tett på den røde streken uten oversikt. Avstanden tilpasser seg dessuten bratthet: høydespennet i et 700 m vindu rundt posisjonen skalerer avstanden opp mot 1,8× der ruta bretter seg mye opp og ned, dempet mykt så den ikke rykker. Dempingen er samtidig løsnet fra λ 3/5 til 1,5/2,5 — med kameraet så langt bak trengs ikke tett sporing, og ved 256× rykket bildet før i hver sving fordi blikkpunktet nådde fram nesten momentant. Nå glir det.

I nattmodus henger det en dus måne på himmelen og 160 bitte små gule stjerner. Stjernene er ett `Points`-objekt uten tekstur og med `sizeAttenuation` av, så de holder samme pikselstørrelse uansett hvor kuppelen er og koster én draw call. Månen er en myk radiell gradient uten skarp kant. Samtidig er en gammel feil rettet: `Immersive3DViewer` manglet `isDark` i prop-deklarasjonen selv om MapView har sendt den hele tiden, så nattmodus startet aldri av seg selv i mørkt tema slik den skulle. Nå gjør den det — og da er det månen man møter.

---

## 2026-08-03 — v4.8.4: Verktøykallet på siste runde blir utført, ikke skrevet ut

«lag tur fra Bondivann stasjon til Vardåsen 349 meter over havet» ga verken rute eller 3D-visning, men et selvsikkert svar om at turen var 11,9 km med 349 høydemeter og 3 timer 11 minutters gangtid. Ingenting av det var sant, og hele kjeden hang i én spiker: verktøykallet ble skrevet ut som tekst i chatten i stedet for å bli utført — `[foreslaa_tur(kartId="…", fraNavn="Bondivann stasjon", tilNavn="Vardåsen")]` sto der ordrett.

Årsaken var at `chatOnce` utledet navnelista til tekst-tolkingen fra `tools`-argumentet. Vi slutter med vilje å tilby verktøy på siste runde, og da ble lista tom — hvorpå `parseTextToolCalls` returnerte umiddelbart og lot teksten stå. Tolkingen falt altså ut nøyaktig der den trengtes mest. Navnelista er nå en egen `toolNames`-parameter som sendes i ALLE runder, uavhengig av hva modellen tilbys.

Runde-budsjettet er hevet fra 4 til 6. Å skille navnebrødre koster runder: «Vardåsen» finnes flere steder i Asker, så modellen brukte opp budsjettet på `sok_i_kartet` før den rakk `foreslaa_tur`. Neurons koster lite (10 000 per døgn gratis, deretter $0,011 per 1000), så taket koster ventetid framfor penger — 6 gir rom for et par oppslag før handlingen uten at en løkke lar brukeren vente et halvt minutt. Viktigere er at taket ikke lenger kan svelge en handling: har modellen ett kall på bordet når taket nås, blir det utført og samtalen avsluttet, i stedet for at kallet forsvinner stille. Taket verner mot at modellen går i løkke, og et allerede formulert kall er ingen ny runde.

Til sist er løgn-vakten utvidet. `harOppdiktedeTurtall()` kjente setningen igjen hele tiden, men var gatet på at en tur FAKTISK var sendt — så da ingen tur ble sendt, slapp tallene rett gjennom. Nevner svaret nå lengde, stigning eller gangtid uten at en tur er beregnet, erstattes det med en ærlig beskjed som samtidig tipser om at flere steder kan hete det samme. Bonus: 3D-oppfølgingen virker igjen av seg selv, siden «Ja» krever et `sisteTur` som bare settes når kallet kjøres.

---

## 2026-08-03 — v4.8.3: Menyen viker for modalen, og slettknappen slutter å skrike

«Mine kart» åpnet som modal *oppå* den åpne hovedmenyen, så du satt igjen med to lag og to lukke-kryss samtidig: menyens hamburger-X øverst til venstre og modalens X øverst til høyre. Ingenting sa hvilket som gjorde hva, og menyens innhold skinte gjennom bak modalen. Nå lukker menyen seg når en modal åpnes — ett lag, ett kryss. Det gjelder alle menyens modaler (Mine kart, Mine ruter, Nytt turkart, Tegnforklaring, Om), ikke bare «Mine kart»: å fikse én ville gitt halvparten den ene oppførselen og halvparten den andre. Modalen var før gatet på `menuOpen`, så gaten er fjernet og rute-endring rydder nå modalen i tillegg til menyen — den kan stå åpen på egen hånd.

«Slett alle kart» var en solid `bg-red-600`-flate med hvit skrift over full bredde, og ble dermed det mest dominante elementet i hele panelet — en sjelden og destruktiv handling som ropte høyere enn «Lag nytt kart». Den er nå tonet rød med kant og et søppelbøtte-ikon, samme mønster som resten av appens aksentknapper (`bg-*-500/15` + `border-*-400/40` + `text-*-100`, der 100-skyggen remappes til mørk rød i lyst tema av `style.css`). Fortsatt utvetydig destruktiv, men den tar ikke lenger blikket først. Samme behandling på «Slett alle ruter». Feil-toasten i kartvisningen beholder solid rød — den *skal* fange blikket.

---

## 2026-08-03 — v4.8.2: Én Lende-knapp, ett anker, én ark-regel

Lende-knappen lå nede til høyre i alle visninger, men var i praksis tre forskjellige knapper: turkartet hadde sin egen 48 px-klynge som ble løftet til `calc(45dvh + 0.75rem)` når Innstillinger åpnet, ruteplanleggingen fikk den globale 56 px chat-FAB-en som la seg rett oppå «Finn grusrute» i skuffens footer, og innholdssidene en tredje variant. Samme knapp byttet altså størrelse, posisjoneringsmodell og gestespråk mens du navigerte. Nå er den én komponent (`FabCluster`) med ett gestespråk overalt: tap viser kart-knottene, lang-trykk åpner Lende-chatten. Knott-plassene betyr klasse av ting og ikke fast inventar — nord «legg kartet der jeg trenger det», nordvest «hva kartet tegner», vest «hvordan kartet ser ut» — så turkartets tre (Sentrer/Strek/Relieff) og planleggerens to (Vis hele ruten eller Sentrer på min posisjon, og Kartlag) deler samme mentale modell uten å måtte være like mange.

Ark-regelen er nå én setning: knappen står fast nederst, dokker rett over en minimert peek-kant, og forsvinner når arket er dratt opp. Det fjernet to feil på én gang. `45dvh`-løftet var galt i to av tre ark-tilstander — ved 138 px peek løftet det knappen langt over skuffkanten, og midt i et drag flyttet den seg ikke i det hele tatt — og infopanelet dekket klyngen helt stille, fordi begge lå på `z-40` og arket kom senere i DOM-en uten at noen kode sa det. `useFloatAboveSheets` mates nå med alle arkene, også Kulturminne og Vannmålestasjon som aldri var med i den ad hoc-e gjensidige utelukkelsen, og avleser `visibleHeightPx` kontinuerlig i stedet for `isMinimized` (som bare settes ved snap). Er vinduet bredt nok til at det står ≥ 132 px kart ved siden av den 700 px brede skuffen, står knappen fast nederst i margen og vandrer ikke i det hele tatt.

Ruteplanleggingen ble ryddigere av det: fit-rute-FAB-en er nå nord-knotten, Kartlag-knappen nede til venstre er nordvest-knotten, og den globale chat-FAB-en er borte derfra — to hjørner tømt, mer kart. Kartlag-panelet blir liggende nede til venstre, siden det er 194 px bredt og ville lagt seg under klyngen. Zoom `+`/`−`/`z11` står bevisst igjen øverst til høyre: det er visningens mest gjentatte handling, zoomen her er elleve diskrete nivåer uten dobbelt-tap-zoom-ut, og å bruke to av tre knott-plasser på én funksjon ville brutt symmetrien med turkartet framfor å skape den. Er grusvei-laget zoom-gatet, dimmes Kartlag-knotten i stedet for å forsvinne, og et tap sier hvorfor.

Gest-håndteringen er samlet i `useLongPress`, som bevarer de to tingene som var lært av ekte enheter: `pointercancel` er en release og ikke en abort (Samsung Internet sender den i stedet for `pointerup` når knappen krymper — uten dette hoppet relieff-knotten over et hakk), og `settled`-vakten gjør committen idempotent. Nytt er at et drag forbi 10 px avbryter trykket, så et lite skli på ankeret ikke lenger veksler klyngen. Lang-trykk var ellers en usynlig gest: ankeret får nå en ring som fyller seg over de 600 ms, en engangs-boble som sier «Hold inne for å spørre Lende», og et «Spør Lende»-valg i hovedmenyen — den ruten en skjermleser-bruker faktisk finner. Alt tre er gatet på invitasjonstokenet, så uinviterte ser fortsatt ingenting. Uten token armeres ingen hold-timer, ingen ring vises, og chat-setningen faller ut av `aria-label` — men ankeret blir stående, for det eier kart-knottene og har alltid en funksjon.

---

## 2026-08-03 — v4.8.1: Kartlag-knapp og attribusjon ligger fast nederst på desktop

I Ruteplanleggeren red Kartlag-knappen nede til venstre og attribusjonen nede til høyre på overkanten av planlegg-skuffen, så de hoppet oppover hver gang skuffen ble dratt eller åpnet. Skuffen er maks 700 px bred og midtstilt, så på desktop står det igjen synlig kart på hver side av den — der skal disse elementene ligge fast nederst, slik linjalen og OSM-kreditten gjør i turkartet. Terskelen er per element: hvert element ligger fast først når det får plass i kartmargen ved siden av skuffen, ellers følger det overkanten som før, så ingenting kan havne under skuffen. Målt i nettleser trenger knappen 60 px marg (fra ~820 px vindusbredde), attribusjonen 108 px (fra ~915 px) og det åpne lag-panelet 214 px (fra ~1130 px). Attribusjonen får kartmargen som maks-bredde når den ligger fast og brytes høyrestilt over et par linjer i stedet for å bli klippet av skuffen. På mobil er margen null, og alt oppfører seg akkurat som før.

---

## 2026-08-03 — v4.8.0: Toppdekket avgjør hvilket ruteforslag som er forhåndsvalgt

Etter tilbakemelding om at planleggeren «velger fast dekke dersom det finnes mellom A og B» er to ting rettet. Forhåndsvalget var låst til «balansert»-profilen — den av de to egne profilene som straffer asfalt minst — så på strekninger der forslagene skilte seg fikk brukeren asfaltruta servert som standard i en grusruteplanlegger (målt Vikersund–Kongsberg: 5 % grus forhåndsvalgt mens «mest grus»-forslaget lå på 35 %). Nå velges forslaget med høyest grusandel, uavhengig av lengde og tid; de andre er fortsatt ett trykk unna. I tillegg var `nosurface` i begge BRouter-profilene skrevet slik at den betydde «surface finnes, men er verken fast dekke eller grus» — altså sand og gress — i stedet for «mangler surface-tag». Hele distrikts-Norge-heuristikken for umerkede småveier var derfor død kode siden v4; målt på ekte OSM-data i Modum/Sigdal/Flesberg/Kongsberg mangler 69 % av 6091 km kjørbar vei surface-tag. Rabatten er nå gatet på «Inkluder antatt grusvei», fordi den ubetinget utkonkurrerer BEKREFTET grus (en kort umerket vei til 1.8 slår en lengre tagget grusvei til 1.0): med avhukingen av er oppførselen uendret, med den på gir «Mest grus» 43,6 % bekreftet grus mot 39,4 % før. Profilversjonen er bumpet til 8, så cachede profil-id-er lastes på nytt.

Målingene er gjort ved å bygge veigrafen fra Overpass og kjøre profilenes kostfunksjon som Dijkstra lokalt, siden brouter.de ikke er nåbar fra CI-sandkassen. Et sidefunn derfra er notert i profil-toppteksten: å skru asfalt-straffen opp fra 4.5 til 6.5–9 ga ikke mer grus, bare lengre ruter — grusandelen begrenses av hvor mye grus som finnes og er tagget, ikke av vektene.

---

## 2026-08-02 — v4.7.1: Tema-bytte skjer nå faktisk — deterministisk ruting

«Bytt til curves» ga «Karttema endret til curves.» uten at kartet skiftet farge. Verktøyet og tolkingen var i orden (alle nøkler og etiketter treffer, også Petrol → mono-slate), men modellen bekreftet uten å kalle det — samme mønster som «Dark mode er aktivert» i v4.6.0, bare vanskeligere å oppdage fordi svaret så riktig ut. En klar bestilling av et bestemt tema håndteres derfor nå deterministisk i klienten, som stinett-spørsmål (v4.3.9) og 3D-oppfølging (v4.4.1): temaet byttes før modellen spørres, og svaret skrives fra det som faktisk skjedde. Spørsmål om hvilke temaer som finnes rutes bevisst IKKE hit — der svarer modellen med verktøyets liste, som den allerede gjorde riktig.

---

## 2026-08-02 — v4.7.0: Chatten styrer kartlagene

Nytt verktøy styr_kartlag lar chatten skru lag av og på enkeltvis («skjul navnene», «slå på parkering»), vise bare et utvalg («vis bare stier og høydekurver»), bytte forhåndsvalg (Tur, Padling, Detaljert, Print) eller nullstille til standard. Kalt uten argumenter svarer det med hele laglista og hva som er synlig akkurat nå, så modellen kan spørre i stedet for å gjette. Lagnavn tolkes norsk-tolerant: både nøkkel («kontur»), etikett («Høydekurver») og omtrentligheter («hus» → Hus og hytter) treffer, og myke bindestreker i etikettene ignoreres.

I motsetning til kart-temaet er lag-synligheten eid av kartvisningen — den nullstilles per kart, kan komme fra init-prefs, og monokrome temaer skrur den om automatisk. Tilstanden er derfor ikke flyttet: MapView publiserer gjeldende lag til en liten bro (useMapLayerControl) og plukker opp ferdig utregnede kommandoer derfra, så alle de eksisterende reglene står urørt. Er ingen kartvisning åpen, sier verktøyet ærlig fra i stedet for å late som.

---

## 2026-08-02 — v4.6.0: Chatten kan bytte kart-tema — og dikter ikke lenger opp verktøy

«Bytt til Dark mode» ga «Dark mode er aktivert» uten at noe skjedde, og andre forsøk ga «[vis3d(false)]» rått i chatten. Modellen hadde ikke noe verktøy for kartets farger, så den påsto først at den hadde gjort jobben og fant deretter opp et «verktøy» av et parameternavn. Begge deler er rettet: nytt verktøy bytt_kart_tema kobler chatten til appens tema-singleton (samme tilstand som menyens mørk-bryter og Tema-fanen), med norsk-tolerant tolking av ønsket («mørkt», «dark mode», «nattkart», «tilbake til vanlige farger») og listing av alternativene når temaet ikke er oppgitt.

Tekst-tolkingen fra v4.4.1 fjerner nå også klammeformen når navnet IKKE er et kjent verktøy — den er uansett aldri noe brukeren skal se. Prosa med vanlige parenteser er urørt; det er klammene som markerer et kall. Systemprompten sier i tillegg at en innstilling aldri skal meldes endret uten at et verktøy har svart ok.

---

## 2026-08-02 — v4.5.1: Infopanelets tips peker riktig, og frister med chatten

Oppdagbarhets-tipset i infopanelet sa at de tre knottene ligger «nede til høyre» — de åpner nå fra Lende-knappen (FAB-klyngen, v4.3.1), så teksten er rettet til å beskrive den veien. Inviterte får i tillegg et eget Chat-avsnitt under, med tre konkrete eksempler på hva de kan spørre om («Hvor mange km sti er det her?», «gå en tur fra parkeringa til toppen», «lag et kart over Sirikjerke») — poenget er å vise at chatten faktisk gjør noe i kartet, ikke bare svarer med ord. Avsnittet er gatet på chat-tokenet, samme gate som Lende-FAB-en, så uinviterte ser fortsatt ingenting om funksjonen.

---

## 2026-08-02 — v4.5.0: «Lag et kart over X og gå en tur fra A til B» — i én setning

Chatten kan nå ta hele bestillingen i ett jafs: lag_kart tar turFraNavn og turTilNavn, og turen tegnes inn av seg selv så snart kartet er ferdig bygget. Nøtten var at kartet ikke finnes når chatten svarer, så koordinatene kan ikke slås opp på forhånd — i stedet følger NAVNENE med som tfn/ttn gjennom byggeflyten (kartvelgeren videreformidler dem til det nye kartet), og MapView løser dem mot kartets egen søkeindeks med findByName når stiene er tegnet. Terreng-først-bygging gjør at indeksen kommer sent, så gjenskapingen prøver på nytt hvert halve sekund i inntil 12 sekunder — samme tålmodighet som kryss-flis-ruting allerede hadde. Er brukeren ute etter 3D også, åpnes den til slutt.

Virker både med lag_kart (bygger med én gang) og foreslaa_nytt_kart (brukeren trykker bygg selv) — bestillingen overlever i begge tilfeller.

---

## 2026-08-02 — v4.4.3: Kartbygging geokoder selv, og verktøykall lekker ikke lenger ut i teksten

«Lag et kart over Sirikjerke i Øvre Eiker» åpnet byggeskjemaet på Stormoen — modellen gjenbrukte koordinatene fra kartet den nettopp hadde snakket om. Samme rotårsak som Krokekra-turen i v4.4.2, og samme kur: lag_kart og foreslaa_nytt_kart tar nå imot «sted» (stedsnavnet slik brukeren sa det, gjerne med kommune) og geokoder det selv. Koordinater er ikke lenger påkrevd, og kartnavnet arves fra stedsnavnet.

Samme skjermbilde viste «[mine_kart_og_ruter()]» som synlig chat-tekst. Tekst-tolkingen fra v4.4.1 kjørte bare når tool-kanalen var tom, og her gjorde modellen ett ekte kall OG skrev det neste som tekst i samme svar. Nå kjører tolkingen alltid, og de to settene slås sammen (duplikater lukes ut).

Til slutt: modellen forsøkte å bygge kart og tegne tur i samme svar. Kartet finnes ikke før byggingen er ferdig, så både verktøybeskrivelsen og systemprompten sier nå at dette er to steg — chatten skal starte byggingen, si fra at den tar 15–60 sekunder, og tegne turen når kartet er oppe.

---

## 2026-08-02 — v4.4.2: Turverktøyene slår opp stedsnavn selv

«Jeg fant Krokekra i dette kartet, men det ligger veldig langt utenfor kartet» — en selvmotsigelse som avslørte hva som skjedde: modellen fant stedet med sok_i_kartet, men sendte deretter koordinater fra et annet oppslag (sok_sted treffer navnebrødre i hele Norge) til foreslaa_tur, og mosaikk-vaktposten stanset turen. Begge stedene lå i samme kart hele tiden. Nå tar foreslaa_tur og foreslaa_rundtur imot STEDSNAVN (fraNavn/tilNavn, origoNavn/viaNavn) og slår dem opp i kartets egne navn med samme søkeindeks som søkefeltet — koordinater er ikke lenger påkrevd, og modellen kan ikke lenger blande inn feil punkt. Oppgitte koordinater brukes fortsatt når navn mangler eller ikke finnes, og vaktposten står som før. Vaktpostens feilmelding ber nå eksplisitt om et nytt forsøk med stedsnavn i stedet for å foreslå et nytt kart.

Søket i én kartflis er samtidig løftet ut av sok_i_kartet til en delt hjelper, så navneoppslaget i turverktøyene bruker nøyaktig samme kodevei.

---

## 2026-08-02 — v4.4.1: «Se ruta i 3D» virker — verktøykall i teksten tolkes

«Se ruta i 3D» ga `[foreslaa_tur(fraLat=59.747514, …, vis3d=true)]` som synlig chat-tekst, mens «se ruten i 3D» virket. Årsaken var ikke ordformen: Llama-modellene faller av og til tilbake til å SKRIVE verktøykallet i svaret i stedet for å bruke tool-kanalen, og da ble handlingen aldri utført. Klienten tolker nå begge de observerte tekstformene — bracket-formen `[navn(k=v)]` og JSON-bloben `{"name": …, "parameters": …}` — til ekte verktøykall og fjerner dem fra teksten. Bare deklarerte verktøynavn godtas, så vanlig prosa med parenteser er urørt.

I tillegg er 3D-oppfølgingen gjort deterministisk: chatten husker turen den nettopp sendte til kartet, så «se ruta i 3D», «vis løypa i 3-D» eller bare «ja takk» rett etter tilbudet åpner nøyaktig den turen i 3D — uten at modellen må gjenskape koordinatene fra historikken. Systemprompten nevner nå også at bokmål har flere bestemte former (ruta/ruten, løypa/løypen).

---

## 2026-08-02 — v4.4.0: Ekte rutetall i chatten — turen beregnes før den tegnes

v4.3.12 stanset oppdiktede rutetall ved å nekte modellen å nevne tall i det hele tatt. Nå får chatten de ekte i stedet: foreslaa_tur og foreslaa_rundtur beregner ruten mot kartets egen lagrede SVG FØR de navigerer — samme graf-parametre, samme snap-terskler og samme rutevalg (indeks 0) som Stifinneren bruker i kartvisningen, og stigning fra kartets eget DEM med samme sampleProfile. Svaret blir «Turen er 4,7 km, 180 høydemeter stigning og omtrent 1 t 14 min gangtid. Den tegnes inn i kartet nå.» — skrevet deterministisk fra tallene, så modellen ikke kan forskyve dem. Ligger målet 150–400 m fra stinettet følger merknaden med i samme setning.

Bonus: forhåndsberegningen fanger «ingen sti i nærheten» før navigering, så chatten sier det ærlig i stedet for å åpne kartet til en feilmelding. Kan den ikke gjøres trygt (punkt i en naboflis, kart uten geodata) faller vi tilbake til v4.3.12-oppførselen uten tall. Snap-tersklene og de routbare ISOM-kodene er samlet i routing.js som én kilde til sannhet — MCP-verktøyene planlegg_rute/planlegg_rundtur har returnert samme tall hele tiden, så chatten tar igjen MCP-flaten.

---

## 2026-08-02 — v4.3.12: Turer til vann og topper uten sti — og ingen oppdiktede rutetall

«Tur fra Stormoen til Stordammen» feilet med «Ingen sti eller vei i nærheten av målet — nærmeste 158 m (maks 150)»: et mål plukket fra kartets egne navn er ofte en flate-sentroide, og for en innsjø lander den midt på vannet. Snappingen er nå to-trinns — innen 150 m er treffet stille som før, mellom 150 og 400 m rutes det dit stinettet kommer nærmest MED en merknad i Stifinner-banneret («Ruten går så nær som stinettet kommer — målet 158 m fra nærmeste sti»), og først over 400 m er det ærlig feil. Connector-streken viste alltid gapet; nå blir turen faktisk tegnet. Samme mekanikk fanger topper uten sti og holmer.

Samtidig: chatten påsto «Turen er tegnet inn … 4,7 km … 180 høydemeter … 1 time 14 minutter» for en tur som aldri ble beregnet. Turverktøyene navigerer bare — ruten beregnes i kartvisningen etterpå — så verktøysvaret KAN ikke inneholde slike tall. Nevner modellen dem likevel, er de diktet opp, og svaret erstattes nå med en ærlig bekreftelse («Jeg åpner kartet og beregner turen nå — lengde, stigning og gangtid vises i kartet»). Samme deterministiske mønster som stinett-svarene i v4.3.10.

---

## 2026-08-02 — v4.3.11: Lende-chat bytter modell til Llama 4 Scout

Llama 3.3 70B viste seg beviselig upålitelig på funksjonskalling — samme spørsmål ga korrekt verktøykall den ene gangen og hermetisk engelsk avvisning den neste, og til slutt dumpet den verktøykall som råtekst med hallusinerte koordinater. Chatten bytter til @cf/meta/llama-4-scout-17b-16e-instruct: nyere funksjonskalling, samme chat-completions+tools-form (drop-in, ingen klientendring), og omtrent halvert neurons-forbruk per melding siden output-prisen er ~1/3 ($0,66 vs $2,25 per M tokens). Byttet er én linje i ai-workerens wrangler.toml; deploy-røyktesten verifiserer modellen fra samme fil og tester et norsk svar. Sikkerhetsnettene fra v4.3.9/v4.3.10 beholdes uendret.

---

## 2026-08-02 — v4.3.10: Stinett-svar kan aldri mer bli «Your input is lacking …»

To harde stengsler oppå v4.3.9-rutingen: (1) når forhåndsanalysen er kjørt, sendes FØRSTE modellrunde uten verktøy — de hermetiske engelske avvisningene er artefakter av funksjonskall-grammatikken og forsvinner når modellen bare skal formatere tekst; (2) svarer modellen likevel hermetisk engelsk (eller tomt), erstattes svaret med et deterministisk norsk sammendrag bygget rett fra analysen (stinettSvarTekst: total med «mer enn»-avrunding, kartstørrelse, lengste strekning, lengste turforslag). Brukeren skal aldri se de meldingene når tallene faktisk foreligger.

---

## 2026-08-02 — v4.3.9: Deterministisk stinett-ruting i chatten

Modellens verktøyvelging viste seg uforutsigbar: samme spørsmål («Hvor mange kilometer tursti i kartet») kunne gi et korrekt analyser_stinett-kall den ene gangen og «Your input is lacking necessary details» den neste — og for hver prompt-utvidelse flyttet skjørheten seg bare. Nå ruter chatten deterministisk: gjenkjennes et stinett-spørsmål (km sti, lengste tur, bratteste/slakeste tur, stinett) mens brukeren står i et kart, kjører klienten analysen selv FØR modellen spørres, og resultatet legges i systemprompten — modellen skal bare formulere svaret på norsk, ikke velge verktøy. Gjenkjenningen (erStinettSporsmaal) er testet på varierte formuleringer; feiler analysen faller chatten stille tilbake til vanlig verktøy-loop.

---

## 2026-08-02 — v4.3.8: Stinett-svaret runder ned og oppgir kartstørrelsen

Brukertest ga «414,7 km sti» — som viste seg å være reelt: GPS-kart er 8 km brede med høyden strukket til skjermformatet (~8×13 km ≈ 105 km²), og Stormoen-området har 3,6 km sti per km² i OSM. Problemet var presentasjonen, ikke beregningen (casing-tvillingene i SVG-en dedupliseres allerede av grafen). Nå: over 30 km droppes desimalene og summen rundes NED til nærmeste tier, med ferdig frase i totalStiTekst («mer enn 410 km»); svaret oppgir kartKm (bredde×høyde) og arealKm2 så modellen kan gi tallet kontekst («på dette 8×13 km store kartet»); og systemprompten ber om norsk svar med totalStiTekst-frasen. Worker 2.3.1 + røyktest-pinne.

---

## 2026-08-02 — v4.3.7: Stinett-analysen kutter mindre — 500 m-terskler

Brukertest på Stormoen (1:10 000, tett stinett) viste at analysens terskler kuttet så mye ekte sti at «4 km i kartet» ga et misvisende inntrykk av området. To justeringer: (1) den dynamiske komponent-terskelen for totalsummen klemmes nå til maks 500 m (før 2 km) — korte men ekte småstier teller med i tette nett; (2) standard minste turlengde for tur-kandidater senkes fra 2 km til 500 m (justerbar med minTurKm, som før, på alle tre flater). Svaret oppgir nå også minTurKm som ble brukt, og merknaden ber modellen nevne ekskludertKm (frakoblede stumper) når totalinntrykket er poenget. Cloudflare-MCP-workeren bumpes til 2.3.0 med matchende røyktest-pinne.

---

## 2026-08-02 — v4.3.6: Chatten forstår «kartet» og spørsmål uten stedsnavn

Brukertest: «Hvor mange kilometer sti i kartet» på et GPS-basert kart ga «Your input is lacking necessary details» — modellen ba om mer info i stedet for å bruke kartet fra konteksten. Systemprompten har nå en eksplisitt IMPLISITT STED-regel øverst: spørsmål uten stedsnavn («kartet», «her», «dette området») gjelder alltid kartet brukeren står i (aktiv kartflis), og modellen skal aldri be om flere detaljer da — den skal kalle riktig verktøy direkte. I tillegg gjentas kartnavn og kartId som klartekst etter kontekst-JSON-en, siden svake modeller gjerne overser felter inne i JSON.

---

## 2026-08-02 — v4.3.5: analyser_stinett kallbart uten kartId i chatten

Brukertest på Røst-kart viste at chatten fortsatt svarte «Your function definitions are not comprehensive enough for this task» — llama-modellens hermetiske klage når et verktøys påkrevde argument ikke er direkte tilgjengelig. analyser_stinett hadde kartId som required, men for stinett-spørsmål finnes det ikke noe tidligere verktøysvar som gir kartId — modellen måtte plukke den ut av kontekst-JSON-en, og det nekter den når feltet er påkrevd. Skjemaet har nå required: [] (losKart faller uansett tilbake til kontekstens kart), beskrivelsen og systemprompten sier eksplisitt «kall uten argumenter når brukeren står i kartet», og feilmeldingen uten noe kart er blitt veiledende i stedet for «Fant ikke kart med id "undefined"».

---

## 2026-08-02 — v4.3.4: Deploy-røyktest i synk med MCP-worker 2.2.0

v4.3.3 bumpet Cloudflare-MCP-workeren til 2.2.0 men glemte versjonspinnen i deploy-workflowens røyktest, som fortsatt ventet på 2.1.0 — den besto ved flaks mot en gammel edge-node, og NESTE deploy ville gått rød når alle noder svarer 2.2.0. Pinnen er nå 2.2.0, `analyser_stinett` kreves i tools/list, og røyktesten kjører et ekte analyser_stinett-kall mot røyk-kartet så det nye verktøyet verifiseres ende-til-ende ved hver deploy.

---

## 2026-08-02 — v4.3.3: Stinett-analyse i chatten og MCP

Nytt verktøy `analyser_stinett` svarer på «hvor mange km sti er det her?» for et lagret kart: total km sti (sti 505/506/507 + skogsbilvei 504, hvert segment telt én gang), lengste sammenhengende turstrekning, og tur-kandidater (A→B eller rundtur, minst 2 km) med gangtid, stigning/fall og bratteste/slakeste parti — med koordinater som kan sendes rett videre til foreslaa_tur/foreslaa_rundtur. Korte småveg-strekk (≤ 300 m) regnes som bindeledd mellom stinett men teller ikke i sti-summen, korte isolerte stumper ekskluderes med dynamisk minstelengde etter sti-tetthet, og 0 treff er et ærlig svar der nettet bare har fragmenter (som på Røst). Kjernen er den rene modulen `src/lib/stinettAnalyse.js` (komponentanalyse uten Stifinnerens 80 m-broer, dobbel-Dijkstra for lengste vandring, sløyfedeteksjon), delt av chatten, den lokale MCP-serveren og Cloudflare-MCP-speilet (v2.2.0).

---

## 2026-08-01 — v4.3.2: FAB-klynge-finpuss etter brukertest

To justeringer av den nye FAB-klyngen: (1) Trykk i kartet lukker ikke lenger knottene — på/av-togglingen på Lende-knappen holdt fint i praksis, og kart-trykk-lukkingen gjorde at klyngen forsvant utilsiktet ved panorering. (2) Lang-trykk på Lende-knappen trigget nettleserens «Kopier bilde»-dialog (logoen er en img); den blokkeres nå med contextmenu.prevent på ankeret pluss pekerdød og callout-fri logo, så lang-trykk er en ren app-gest (Lende-chat).

---

## 2026-08-01 — v4.3.1: FAB-klynge — Lende-knappen som anker for kart-knottene

Fire knotter nederst til høyre ble for voldsomt etter at chat-FAB-en kom til. Nå er Lende-knappen (app-logoen) eneste synlige knott i kartvisningen — for alle brukere. Sentrer-, strek- og relieff-knottene er skjult som standard og springer ut fra ankeret med gummibånd-animasjon (overshoot-bezier): sentrer mot nord (rett over), strek mot nordvest og relieff mot vest. Et vanlig tap viser/skjuler knottene — likt for alle brukere; lang-trykk åpner Lende-chatten (kun med invitasjonstoken). Et trykk hvor som helst i kartet lukker klyngen igjen. Knottene beholder sin gamle oppførsel (tap = steg, lang-trykk = innstillingspanel), og hint-bobla følger klyngens åpne/lukkede tilstand. LendeChatFab er forenklet til kun global (fixed) modus — kartvisningens inline-variant er erstattet av ankeret.

---

## 2026-08-01 — v4.3.0: Sømløs kryss-flis-ruting fra chatten + data-meta-fiksen

Milepælen: turer og rundturer fra Lende-chat kan nå gå PÅ TVERS av kartfliser i en mosaikk. To brikker: (1) vaktposten i foreslaa_tur/foreslaa_rundtur godtar punkter i hele mosaikken (nabofliser via bbox-nærhet, ny `bboxAvstandKm`), ikke bare aktiv flis; (2) MapView-gjenopprettingen venter (maks ~12 s, token-invalidert ved navigasjon) på at spøkelses-flisene som dekker turpunktene er tegnet før ruting — Stifinner-grafen leser ghost-paths (testdekket fra før), så ruta beregnes sømløst over grensen. Verifisert ende-til-ende i ekte Chromium: to ekte nabofliser (Kartverket-data) seedet i IndexedDB, tur-query med mål i naboflisa → spøkelses-flis lastet og rute tegnet på 1,4 s. Underveis ble en alvorlig v4.2.8-bug avdekket: lagrede app-kart har IKKE noe meta-felt (kun MCP-bygde har det) — sok_i_kartet leste `kart.meta.utmBbox` og feilet dermed på alle ekte app-kart (den faktiske rot-årsaken til Stordammen-savnet). Kartets UTM-forankring leses nå fra SVG-ens eget `data-meta`-attributt (`metaFraSvgEl`), samme kilde som spøkelses-flisene bruker.

---

## 2026-08-01 — v4.2.11: Kartverktøyene faller tilbake til kartet brukeren står i (kartId-løser)

Stordammen-mysteriet løst: et headless-bygd kart over samme utsnitt (Stormoen/Konnerud) beviste at søket finner Stordammen fint — feilen lå i kart-id-en verktøyet fikk. Verktøybeskrivelsene sier «utelat kartId når brukeren står i kartet», men koden falt aldri tilbake til kontekstens kartId: utelatt eller utdatert id (fra tidligere i samtalen — modellen gjenbruker gjerne gamle id-er fra historikken) ga «fant ikke kart»/tomt søk. Ny felles løser (`losKart`) i sok_i_kartet/foreslaa_tur/foreslaa_rundtur: prøv oppgitt id, fall tilbake til kontekstens kartId hvis den ikke finnes — kartet brukeren ser på vinner alltid over samtale-historikk. Prompten sier nå også eksplisitt at id-er fra tidligere i samtalen kan være utdatert. (v4.2.10-endringen — brukerPosisjon i konteksten — var reell nok: «min posisjon» var tidligere kartsenteret, nå er det GPS-prikken; men den var ikke årsaken til dette søke-feilslaget.)

---

## 2026-08-01 — v4.2.10: Chatten kjenner GPS-posisjonen din («fra min posisjon»)

Felt-test: «gå en tur fra min posisjon til Stordammen» — chatten hadde ikke brukerens GPS-punkt i det heletatt (konteksten bar kartsenteret, ikke den blå prikken). MapView legger nå `brukerPosisjon` (userPos.latRaw/lonRaw, den blå GPS-prikken) inn i chat-konteksten når GPS er aktiv, og systemprompten definerer: «min posisjon» = brukerPosisjon; mangler den skal chatten be brukeren aktivere GPS eller oppgi startsted — aldri gjette. Dermed virker «fra min posisjon»-turer sammen med naboflis-søket fra v4.2.9.

---

## 2026-08-01 — v4.2.9: Kartsøket i chatten dekker hele mosaikken + field-sizing på meldingsfeltet

To brukerønsker: (1) `sok_i_kartet` søker nå i aktiv kartflis PLUSS alle grid-kompatible nabofliser (samme kompatibilitets-sjekk som spøkelses-flisene i MapView, `tilesAreGridCompatible`), så det viste kartet oppleves som ett søkbart kart — hvert treff merkes med hvilken flis det ligger i (kartId/kartnavn), og prompten instruerer chatten: treff i en naboflis → tilby å åpne den flisa eller bygge ett større kart, siden turer foreløpig bare kan tegnes innenfor én flis (sømløs ruting på tvers av fliser via chat er neste milepæl — Stifinneren kan det allerede manuelt når naboflisene er tegnet). (2) Meldingsfeltets auto-høyde bruker nå CSS `field-sizing: content` (min 2, maks 4 rader, vokser oppover fra den bunnforankrede raden) i stedet for JS — nettlesere uten støtte får fast 2 rader.

---

## 2026-08-01 — v4.2.8: Chatten søker i kartets egne navn (sok_i_kartet) + større meldingsfelt

Felt-test nr. 5: «tur til Stordammen» endte et tilfeldig sted på åssiden — chatten geokodet på nett (sok_sted) og traff feil navnebror, enda kartet har Stordammen navngitt. Nytt klient-verktøy `sok_i_kartet`: søker i det lagrede kartets egne stedsnavn/tjern/topper/parkeringer med samme buildSearchIndex/filterIndex som appens søkefelt, og returnerer kartets eksakte koordinater. Implementasjonsdetalj: getBBox() kaster på urendrede SVG-er, så den parsede SVG-en monteres usynlig i DOM-en mens indeksen bygges — verifisert i ekte Chromium mot vite dev (navngitt vann-polygon funnet på eksakt posisjon, «vann»-nøkkelord virker). Systemprompten er snudd: til start/mål/vendepunkt i turverktøyene brukes ALLTID sok_i_kartet først (kartets navn er fasit); sok_sted er for steder utenfor kartene og nye kart, og finner ikke kartsøket stedet skal chatten si det ærlig og tilby lag_kart. I tillegg: meldingsfeltet i chat-modalen er nå to rader som utgangspunkt og vokser med innholdet opp til fire (bunnforankret — vokser oppover), med auto-reset etter sending og etter diktering.

---

## 2026-07-31 — v4.2.7: Kritisk fiks — kartvisningen krasjet ved åpning (v4.2.5-regresjon)

Alle kart ga svart skjerm og redirect til forsiden: aktivTur-watcheren fra v4.2.5 refererte `stiSelectedClimb` som deklareres ~770 linjer lenger ned i MapView — en immediate-watch som kastet «Cannot access before initialization» (TDZ) ved mount, fanget av den globale feilhåndtereren i main.js som rydder kart-tilstand og sender brukeren hjem. Watcheren er flyttet ned etter stiSelectedClimb-deklarasjonen (med kommentar om hvorfor den MÅ stå der). Verifisert i ekte Chromium (Playwright mot bygget app): /kart/vardasen monterer uten pageerror, ingen redirect, SVG-en rendres. Enhetstestene fanget ikke dette (MapView har ingen mount-test) — nettleser-røyk er nå en del av sjekklisten for MapView-endringer.

---

## 2026-07-31 — v4.2.6: Taleinput i Lende-chat

Chatten har fått mikrofonknapp i meldingsfeltet — samme `useSpeechInput`-komposable og knappemønster som søkefeltene (norsk tale til tekst, rød pulserende knapp mens den lytter, skjult i nettlesere uten støtte). Transkriptet legges i feltet og brukeren sender selv, akkurat som i søket; diktering stoppes automatisk hvis chatten lukkes. Velkomstteksten i tom chat er samtidig oppdatert — den påsto fortsatt at chatten «bare kan svare», men nå kan den jo bygge kart, tegne turer/rundturer og vise 3D.

---

## 2026-07-31 — v4.2.5: Chatten kjenner turens nøkkeltall (aktivTur i konteksten)

Felt-test nr. 4: «hvor mange høydemeter har denne turen?» etter en tegnet rundtur — chatten hadde ingen data om ruta og famlet (ærlig «kan ikke beregne», men også et nytt verktøykall som dro i gang 3D). Nå legger MapView den aktive Stifinner-/Runde-ruta inn i chat-konteksten: `aktivTur` med type (fottur/rundtur), lengde, stigning/fall (fra samme DEM-profil som «Valgt rute»-linja) og estimert gangtid (Naismith) — oppdatert reaktivt når ruta endres eller velges bort. Systemprompten har fått regelen: spørsmål om den tegnede turen besvares fra aktivTur — aldri nye verktøykall eller 3D for å svare på et spørsmål, og mangler aktivTur skal modellen si at ingen tur er tegnet inn.

---

## 2026-07-31 — v4.2.4: 3D i chatten er opt-in — tegn ruta først, tilby 3D etterpå

Felt-test nr. 3: rundturen ble tegnet perfekt, men chatten hoppet rett i 3D-visningen uten at brukeren hadde bedt om det (modellen satte vis3d selv). Nå er 3D strengt opt-in i BEGGE turverktøyene: `vis_tur_i_3d` er døpt om til `foreslaa_tur` (gammelt navn består som alias for pågående samtaler) og åpner ikke lenger 3D automatisk — buildTourQuery setter v3d kun når vis3d er eksplisitt satt, samme som foreslaa_rundtur. Verktøybeskrivelsene og systemprompten sier nå tydelig: sett ALDRI vis3d uten at brukeren har bedt om 3D, og tilby heller 3D-visning som et oppfølgingsspørsmål etter at turen er tegnet. Verktøyets merknad til modellen speiler valget (med/uten 3D), så bekreftelsen i chatten stemmer med det som faktisk skjer.

---

## 2026-07-31 — v4.2.3: Lende-chat kan foreslå rundturer i kartet (foreslaa_rundtur)

Felt-test nr. 2: «kan du foreslå en rundtur?» i Stormoen-kartet fikk chatten til å åpne «Nytt turkart» i delingsmodus — den hadde rett og slett ikke noe rundtur-verktøy og grep til det nærmeste den fant. Nytt klient-verktøy `foreslaa_rundtur` (kartId + origo + vendepunkt): navigerer i det lagrede kartet med rundtur-dyplenke-parametrene (olat/olon + rtv uten mål — samme format som «Del rundtur» og MCP-serverens tur3dUrl), så MapView tegner sløyfen med Runde-maskineriet (beginLoop). 3D åpnes bare på forespørsel (vis3d) — standard er å tegne ruten i kartet. Samme bbox-vaktpost som vis_tur_i_3d (punkter utenfor kartet avvises før navigering), og systemprompten har fått en tydelig regel: turer/rundturer til steder som ligger i et lagret kart bruker tur-verktøyene — nytt kart er KUN for områder brukeren ikke har kart over — og mangler startpunkt skal modellen spørre (ikke gjette). Ren query-bygging (`buildRundturQuery`) er skilt ut og rundtrip-testet mot parseTourQuery.

---

## 2026-07-31 — v4.2.2: Lende-chat starter ikke turer utenfor kartet

Feilrapport fra felt: «lag sti fra Stormoen til kulturminnet ved Narverudgruvene» i Konnerudkollen-kartet geokodet feil navnebror (mange steder heter Stormoen), startet turen med punkter 20+ km utenfor kartet (Stifinner-feilen «Ingen sti eller vei i nærheten», rød målprikk i kartet), lukket chatten — og påsto etterpå at ruta var på plass. Tre fikser: (1) vaktpost i vis_tur_i_3d — punkter utenfor kartets bbox (ny `kmUtenforBbox`, testet mot Stormoen-scenarioet) avvises med forklarende feil FØR navigering, så chatten forblir åpen og ingen prikk settes; (2) sok_sted oppgir nå `avstandKmFraKartet` per treff (nærmest først) når et kart er åpent, så modellen kan velge riktig navnebror — chat-konteksten sendes inn i verktøykjøringen; (3) skjerpet systemprompt: velg treffet nærmest kartet eller spør, og gjengi verktøyfeil ærlig — aldri påstå at en handling er utført når verktøyet feilet.

---

## 2026-07-31 — v4.2.1: Lende-chat kan bygge nye turkart (lag_kart)

Chatten i appen kan nå lage kart selv: nytt klient-verktøy `lag_kart` («lag et kart over Håøya») som gjenbruker akkurat samme byggeflyt som «Nytt turkart». Verktøyet navigerer til `/nytt` med senter/størrelse/navn i URL-en pluss ny `auto=1`-param — MapPickerContent gjenbruker del-lenke-parsingen (parseShareInvite) for feltene og starter byggingen automatisk med det eksisterende progress-UI-et; kartet åpnes når det er ferdig. Invitasjonsbanneret droppes (dette er brukerens egen bestilling, ikke en delt lenke), og ved byggefeil slippes felt-låsen så brukeren kan justere og prøve igjen i skjemaet. `foreslaa_nytt_kart` består som den forsiktige varianten (utfylt skjema, brukeren trykker bygg selv) — systemprompten skiller: lag_kart når brukeren eksplisitt ber om å lage/bygge, foreslå-varianten ellers, og modellen er instruert om å ikke love at byggingen lykkes. Ren query-bygging (`buildLagKartQuery`, km clampet 1–16, default 4) er skilt ut og testet.

---

## 2026-07-31 — v4.2.0: Remote MCP fase C — turrapport, kartjustering og rute-beriking

Siste porteringsetappe: de tre gjenværende stdio-verktøyene kjører nå på `lende-mcp`-Workeren, som dermed har alle 12 verktøy. `berik_rute` planlegger en rute på et bygget kart (kartRef) og finner det som ligger langs den — fredede kulturminner (Riksantikvaren), verneområder (Naturbase), rødlistede arter (GBIF × norsk rødliste, med rødlista bundlet inn fra `public/data` siden Workeren ikke har filsystem) og NVE-vannstasjoner. `turrapport_svg` lager den komplette samle-rapporten (kartutsnitt med rute, høydeprofil, funn, veibeskrivelse med sti-kryss-varsler) og skriver både SVG og Markdown til R2 med hentbare URL-er. `juster_kart` gir drawer-innstillingene (tema/lag/preset/strek/sti-farger) per kartRef: de lagres i R2 (`innstillinger.json`), en justert kartkopi returneres som URL, og innstillingene påføres alle senere SVG-utdata — verifisert ved at turrapporten arvet dark-tema og strek-skala fra et tidligere juster_kart-kall. Røyktesten er i tillegg hardnet mot edge-propagering (fase B attempt 2-feilen): både /health- og initialize-pollen venter nå på riktig server-versjon (2.1.0) før verktøykallene starter, og kjeden er utvidet med juster_kart → hent justert SVG. Hele fase C verifisert lokalt i workerd mot ekte kilder (318 GBIF-observasjoner, 23 rødlistede, 4 veibeskrivelse-steg). berik_rute/turrapport_svg kjøres ikke i CI-røyken (eksterne kilder er for trege/flakete for hver deploy).

---

## 2026-07-31 — v4.1.1: MCP-deploy installerer rot-avhengigheter

Fase B-deployen feilet i bundlingen: wrangler fant ikke `src/lib` sine avhengigheter (d3-contour, geotiff, polygon-clipping, graphology, rbush, simplify-js m.fl.) fordi workflowen bare kjørte `npm install` i `cloudflare/mcp-worker/` — pakkene bor i rot-`package.json`, og esbuild leter oppover fra fila som importerer. Lokalt fantes alltid rot-`node_modules`, i CI aldri; fase A slapp unna fordi geocode/NVE bare bruker `fetch`. Workflowen installerer nå rot-avhengighetene før deploy (verifisert med `wrangler deploy --dry-run`), og trigger-stiene er utvidet til hele `src/lib/**` + `mcp/headless.js` siden Workeren nå bundler alt dette. Ren workflow-endring.

---

## 2026-07-31 — v4.1.0: Remote MCP fase B — bygg komplette turkart fra Claude Chat

Den store porteringen: hele kart-kjeden fra stdio-MCP-serveren kjører nå på `lende-mcp`-Workeren, så eksterne MCP-klienter (Claude Chat, Claude Code) kan bygge komplette turkart over internett. Sju nye verktøy: `bygg_kart` (headless bygging med ekte Kartverket DTM/DOM, OSM og N50 — samme buildMapHeadless som stdio-serveren, linkedom bundles fint av wrangler), `planlegg_rute` og `planlegg_rundtur` (ISOM-vektet Dijkstra på kartets stinett, med stigning/gangtid og tur3dUrl-dyplenke), `hoydeprofil`, `eksporter_gpx`, `finn_poi_paa_kart` og `sok_kart`. Tilstandsmodellen fra utredningen landet på den tilstandsløse varianten med R2 som bærer (nytt `kartlager.js`): bygg_kart returnerer en kartRef, alle senere kall laster SVG + DEM (Float32Array binært) + meta fra R2-bucketen `lende-mcp`, og utdata (kart-SVG, GPX, rundtur-SVG) serveres token-gatet via `GET /fil/…` med kallerens token i lenken. Remote-taket for halfKm er 10 (CPU-forsiktighet; Workers Paid gir 30 s). Alt verifisert lokalt i workerd: ekte Vardåsen-bygg (Kartverket-terreng 99–348 moh, 178 KB SVG), sok_kart fant toppen (349 moh), planlegg_rute ga tre alternativer med stigningstall, GPX validert, filserving 200/401. Deploy-workflowen oppretter R2-bucketen idempotent og røyktesten kjører hele kjeden bygg→søk→hent mot produksjon. Turrapport/juster_kart/berik_rute gjenstår som fase C.

---

## 2026-07-31 — v4.0.2: MCP-røyktestens sok_sted-sjekk matcher escapet JSON

Andre kjøring av MCP-røyktesten viste at alt virker i produksjon — initialize, tools/list og et ekte sok_sted-kall (Kartverket SSR fant «Håøya, Porsgrunn» fra den deployede Workeren) — men selve sjekken feilet: MCP-svar er JSON-i-JSON der verktøyets utdata ligger escapet i en text-blokk (`\"treff\"`), så grep-mønsteret med rene anførselstegn matchet aldri. Mønsteret er løsnet til å matche selve nøkkelordet. Første kjøring feilet i tillegg på 404 under initialize — det var aller første utrulling av en helt ny Worker, og noen edge-noder hadde den ikke ennå; re-kjøringen bekreftet at protokollen svarte. Ren workflow-endring.

---

## 2026-07-31 — v4.0.1: Remote MCP-server (Spor 1, fase A) — Lende-verktøy for eksterne MCP-klienter

Spor 1 fra MCP-utredningen er i gang: ny Cloudflare Worker (`cloudflare/mcp-worker/`, deployes som `lende-mcp`) eksponerer Lendes MCP-verktøy over MCP-standardens Streamable HTTP-transport, så eksterne klienter — Claude Chat (custom connectors), Claude Code, Claude Desktop — kan bruke dem over internett. Fase A er tilstandsløs (Agents-SDK-ens `createMcpHandler`, ingen Durable Objects) med de to verktøyene som ikke trenger et bygget kart: `sok_sted` (Kartverket SSR + Nominatim, med utstrekning og anbefalt kartstørrelse) og `vannmalestasjoner` (NVE HydAPI via nve-proxyen, nå med påkrevd senter/bbox). Verktøy-logikken er portert fra stdio-serveren (`mcp/server.js`) og bruker samme `src/lib`. Tilgang: samme per-bruker-GUID-er som lende-ai — `Authorization: Bearer` eller `?token=` i URL-en (Claude Chat-connectors tar kun en ren URL). Alt er verifisert lokalt med wrangler dev (initialize-håndtrykk, tools/list, ekte Håøya-oppslag, 401-port), og deploy-workflowen kjører samme MCP-protokoll-røyktest mot den deployede Workeren. Viktig implementasjonsfunn nedfelt i README: handler/server må bygges per forespørsel (én McpServer-instans tåler bare én transport), og `agents`-pakken krever `ai` som peer-avhengighet — begge pinnet i lockfile. Fase B (bygg_kart + rute-/rapportverktøy med kart-tilstand i R2) er neste; Workers Paid (30 s CPU) er aktivert og klart.

---

## 2026-07-31 — v4.0.0: Lende-chat — og 3D-turer fra chat virker også i det åpne kartet

Ny hovedversjon (avtalt): v3.0.30–v3.0.35 bygde Lende-chat — KI-assistent med invitasjonstilgang, logo-FAB, kartkontekst og fem klient-side verktøy på gratis Cloudflare Workers AI — og 4.0.0 markerer at helheten nå er i drift. Selve endringen i denne versjonen fikser den siste brukertest-feilen: «vis turen i 3D» mens man allerede sto i målkartet gjorde ingenting synlig, selv om chatten meldte suksess. Årsak: `vis_tur_i_3d` navigerer til samme kart-rute med nye tur-parametre i URL-en, men komponenten remontes ikke (App.vue keyer visningen på route.path, som er uendret), og tur-parametrene ble bare lest ved kartlast. MapView har nå en watcher på tur-parametrene (olat/dlat/rtv/ri/v3d/tn) som nullstiller en eventuell aktiv Stifinner-økt og kjører samme gjenoppretting som ved last — rute tegnes, og 3D åpnes når ruta finnes. I tillegg er verktøysvaret gjort ærlig: modellen instrueres om å ikke love 3D-visning, men si at appen prøver — punkter utenfor kartet eller uten sti i nærheten gir feilmelding i kartet (trolig medvirkende i testen: Stormoen ligger utenfor et 3 km Konnerudkollen-kart). CLAUDE.md-merknaden om 4.0.0-bumpen er fjernet, som avtalt.

---

## 2026-07-31 — v3.0.35: Verktøy-runde 2 fungerer — sanert meldingsform mot Workers AI

Første test av Fase 3 («lag et kart over Håøya») stoppet med skjemafeil 5006 fra Workers AI i runde 2 — modellen valgte riktig verktøy, men da chatten sendte modellens egen assistent-melding tilbake i rå OpenAI-form, ble den avvist: `content` var `null` (skjemaet krever streng), og meldingen bar en hale av null-felter (refusal, annotations, …). Chatten bygger nå en sanert assistent-melding selv — `content` alltid streng, `tool_calls` rekonstruert deterministisk fra de normaliserte kallene — og tool-svaret følger Cloudflares dokumenterte form (`role:"tool"` + name + content, pluss tool_call_id). Røyktesten i deploy-workflowen har fått en verktøy-rundtur som sender nøyaktig denne meldingsformen (hardkodet sok_sted-kall + resultat) og krever tekstsvar tilbake — så denne feilklassen fanges deterministisk i CI ved fremtidige modell- eller skjemaendringer, uavhengig av om modellen selv velger å kalle verktøy.

---

## 2026-07-31 — v3.0.34: Lende-chat kan nå gjøre ting — fem verktøy (Fase 3, MVP)

Chatten er ikke lenger bare svar: modellen har fått fem klient-side verktøy den kan kalle, og appen utfører dem lokalt i nettleseren (Spor 2 fra MCP-utredningen — samme funksjoner som appen allerede har, intet nytt server-maskineri). Verktøyene: `sok_sted` (stedsnavn → koordinater via geocode), `mine_kart_og_ruter` (lagrede kart og grusruter fra IndexedDB — «favorittruta mi» fungerer nå), `apne_kart`, `foreslaa_nytt_kart` (åpner «Nytt turkart» med senter/størrelse/navn ferdig utfylt — brukeren bekrefter og bygger selv, chatten kan aldri starte bygging på egen hånd) og `vis_tur_i_3d` (fottur A→B i 3D på et lagret kart, via samme dyplenke-params som delte turlenker). «Lag et kart over Håøya» blir dermed: sok_sted → foreslaa_nytt_kart → byggeskjema klart til bekreftelse. Løkka i `useLendeChat` tar maks 4 verktøy-runder per melding, viser norsk statuslinje per kall («Søker etter 'Håøya' …»), og verktøy som navigerer lukker chat-modalen så man ser hva som skjer. Verktøy-runder kjører ikke-strømmende (Workers AI støtter ikke streaming+tools pålitelig) — svaret kommer samlet, med pulserende status imens. Kartvisningens chat-kontekst inkluderer nå kartId, så «vis turen i 3D her» virker uten oppslag. Nye tester for verktøykall-parsing (begge Workers AI-formatene), tur-query-roundtrip mot parseTourQuery og liste-projeksjonen.

---

## 2026-07-31 — v3.0.33: Lende-chat kjenner nå appens funksjoner — fotturer henvises til Stifinneren

Første brukertest avdekket at chatten sendte alle tur-spørsmål til «Turplanlegger» — også fotturer i det åpne kartet, som hører til Stifinneren. Årsaken var en for fattig system-prompt: modellen kjente bare til «Nytt turkart» og «Turplanlegger». Prompten har nå en funksjonsguide som skiller riktig: fottur i kartet → Stifinneren (snarveis-knappen eller «Naviger hit» via long-press, 1–3 ruteforslag med via-punkter), rundtur → «Runde»-knappen, avstand → «Måling», stedsinfo → long-press/«Informasjon», grus-/sykkelruter → Turplanleggeren, nytt område → «Nytt turkart» — med eksplisitt regel om at fotturer aldri skal henvises til Turplanleggeren. Kun prompt-endring i `useLendeChat.js`; ingen Worker- eller UI-endringer.

---

## 2026-07-31 — v3.0.32: Worker-deployen gjort utrullings-robust

Modellbyttet i v3.0.31 var korrekt (wrangler lastet opp Llama-versjonen), men røyktesten feilet likevel: den traff en gammel Worker-versjon som fortsatt lå på Cloudflare-kanten — edge-propagering kan ta opp mot et minutt, og `secret put`-steget lagde dessuten sin egen versjon *etter* deployen, så «siste versjon» ikke var wrangler.tomls. To endringer i workflowen: (1) secret-pushen kjører nå FØR deployen (tolerant ved aller første kjøring), så siste deployede versjon alltid er den wrangler.toml beskriver; (2) røyktesten poller `/health` til den rapporterer modellen fra wrangler.toml (maks ~2 min) i stedet for en fast `sleep 5`, og feiler med tydelig melding hvis en gammel versjon blir hengende. Ingen endringer i Worker-koden eller appen.

---

## 2026-07-31 — v3.0.31: Modellbytte til Llama 3.3 70B + robust svarformat-parsing

Røyktesten i deploy-workflowen gjorde jobben sin ved første ekte kjøring: GLM-4.7-flash viste seg å være en resonneringsmodell som brukte hele token-budsjettet på intern «tenking» (på engelsk) uten å levere svar, og den svarer dessuten i OpenAI-format (`choices[].message.content`) i stedet for klassisk Workers AI-format (`{response}`) — chat-klienten ville fått tomme svar. To fikser: (1) Worker-modellen er byttet til `@cf/meta/llama-3.3-70b-instruct-fp8-fast` — svarer direkte uten tenke-omvei (raskere chat), klassisk svarformat og solid norsk; bytte tilbake er fortsatt én linje i wrangler.toml. (2) Klienten (`lendeAi.js`) har fått en `extractText`-funksjon som forstår begge svarformatene (både stream- og ikke-stream-varianten) og bevisst ignorerer resonnerings-felter, så fremtidige modellbytter — f.eks. tilbake til en tool-calling-modell i Fase 3 — ikke kan knekke chatten. Røyktesten godtar nå begge formatene (men krever fortsatt faktisk svartekst) og har fått større token-budsjett. Nye tester for begge formater og GLM-tilfellet fra loggen.

---

## 2026-07-31 — v3.0.30: Lende-chat — KI-assistent i appen (Fase 2)

Appen har fått Lende-chat: en KI-assistent som vet hvilket kart du ser på. Inngangen er en klassisk FAB nederst til høyre med app-logoen — alltid ett trykk unna på forsiden og i planleggeren (globalt montert i App.vue), og i kartvisningen som nederste knott i den eksisterende knott-kolonnen (sentrer/strek/relieff), der den arver panel-transisjonene. Knappen finnes kun for inviterte: eieren deler en lenke med `?ai-token=<guid>`, appen plukker opp parameteren ved oppstart (før ruting), lagrer den som `lende-ai-token` i localStorage og vasker URL-en. Chatten åpnes i en global modal (AppModal-skallet) med strømmende svar, stopp-knapp, «Ny samtale» og historikk som overlever både lukking og navigasjon. Konteksten følger visningen: i kartvisningen sendes kartnavn, senter, størrelse og ekvidistanse med i system-prompten (`setChatContext`), i planleggeren visningstypen — så «hva er dette for et område?» handler om kartet på skjermen. Fase 2 er ren spørsmål/svar; modellen sier ærlig fra at kartbygging/ruteplanlegging via chat kommer senere (Fase 3, samme modal). Klienten (`lendeAi.js`) snakker med lende-ai-Workeren fra v3.0.29 (Workers AI, per-bruker-tokens), med SSE-parsing testet i `lendeAi.test.js` og norske feilmeldinger for 401/kvote/nettfeil. Deploy-workflowen har i tillegg fått en røyktest som verifiserer /health, 401-porten og et ekte norsk modellsvar ved hver deploy.

---

## 2026-07-30 — v3.0.29: Fase 1 av KI-planen — lende-ai-Worker med per-bruker-tokens

Første byggestein i KI-chatten: en ny Cloudflare Worker (`cloudflare/ai-worker/`, deployes som `lende-ai`) som kjører chat-inferens via Workers AI-bindingen — ingen ekstern API-nøkkel finnes, og gratiskvoten på 10k neurons/dag dekker normal bruk. Tilgang styres av per-bruker-GUID-er i secreten `LENDE_AI_TOKENS` (kommaseparert liste); kall uten gyldig `Authorization: Bearer`-token avvises, siden CORS alene ikke er tilgangskontroll. Én bruker kan trekkes tilbake uten at de andre bytter kode. Workeren eksponerer kun `POST /api/ai` (meldinger + valgfrie verktøy, streaming støttes) og en uautentisert `GET /health`, begrenser body og max_tokens, og har modellen som var (`@cf/zai-org/glm-4.7-flash` som start — bytte er én linje). Deploy skjer automatisk via ny GitHub Actions-workflow (`deploy-ai-worker.yml`) med tre repo-secrets; token-lista pushes til Workeren ved hver deploy, så brukeradministrasjon er å redigere GitHub-secreten. Utredningen i `docs/MCP_REMOTE_CHAT.md` har fått en «Tilgangskontroll»-seksjon som nedfeller designet, og `.gitignore` dekker nå `.dev.vars`/`.wrangler` (README-en til nve-proxyen antok dette allerede). Ingen endringer i selve appen ennå — klient-siden kommer i Fase 2.

---

## 2026-07-30 — v3.0.28: MCP/chat-utredningen oppdatert med personlig kontekst og Workers AI

Ren dokumentasjonsendring i `docs/MCP_REMOTE_CHAT.md`. To nye seksjoner: (1) «Personlig kontekst» spesifiserer hvordan chat-en skal kunne relatere til brukerens eget innhold — et klient-side verktøy over lagrede kart/ruter i IndexedDB, gjenbruk av den eksisterende 3D-dyplenken (`tour3dLink.js`/`tur3dUrl`), og valgfri favoritt-markering + søkehistorikk; alt lokalt og dermed automatisk per bruker uten backend. (2) «Modellvalg og kostnad» nedfeller konklusjonen fra kostnadsutredningen juli 2026: Cloudflare Workers AI ser ut til å holde for chat-funksjonen — `env.AI`-bindingen fjerner hele nøkkel-problemet, katalogen har fått dedikerte tool-calling-modeller (GLM-4.7-flash, Kimi K2), og gratiskvoten på 10k neurons/dag dekker normal bruk med 5 brukere; forbeholdene (norsk-kvalitet, verktøykjeder på norsk) og fallback-veien til Gemini Flash/Claude står også der. Ingen kodeendringer.

---

## 2026-07-30 — v3.0.27: Kart-tekstur med vannstasjoner, faste turnåler og lengdestyrt tempo

Tre 3D-forbedringer. (1) Kart med NVE-vannstasjoner (f.eks. Grefsenkollen ved Maridalsvannet) mistet hele kart-teksturen i 3D: hydro-laget har nestede grupper per stasjon, og runtime-lag-strippingen brukte en non-greedy regex som kuttet ved første lukke-tag — ubalansert XML fikk hele SVG-rasteriseringen til å feile, og terrenget falt til grå hillshade uten kartografi. Strippingen er nå balansert (ny delt svgLayerStrip.js), som også fikser SVG/PNG/PDF-eksport av kart med annoteringer eller spor. (2) POI-knappen i 3D er default AV og styrer kun severdigheter og hjem-skiltet — knappenålene for start (grønn), vendepunkt/via (oransje) og mål (rød) er alltid synlige. (3) Standard avspillingstempo følger turens lengde: under 3 km = 64×, 3–12 km = 128×, over 12 km = 256×.

---

## 2026-07-30 — v3.0.26: 3D-turen viser aldri fantasi-terreng

Når en tur gikk utenfor aktiv kartflise og Kartverket-WCS ikke svarte (mobilnett/CORS), kunne DEM-fallbacken levere det syntetiske testterrenget — en Gauss-topp midt i utsnittet med sinus-støy. 3D-visningen rendret da konsentriske, bølgete kurve-ringer rundt et ikke-eksisterende fjell, prikke-klynge på «toppen» og diagonalstripete relieff, i stedet for det ekte terrenget. fetchDEMWithCache kan nå avvise syntetisk DEM (rejectSynthetic), og 3D-forberedelsen bruker det: ved nettfeil faller den i stedet tilbake til flisas ekte lagrede høydedata blittet inn i union-utsnittet (utenfor flisa = havnivå). Kartbyggingens egen syntetiske fallback er uendret.

---

## 2026-07-30 — v3.0.25: FAB-knottene bunnjustert

De tre FAB-knottene til høyre i kartet (sentrer, strek, relieff) hang 5 rem over bunnen — plass som var reservert til attribusjonsboksen nede til høyre, fjernet i v2.4.26. Stabelen er nå bunnjustert med skalalinjalen (bottom-3 + safe-area). Løftet når bunn-arket er åpent på mobil er uendret.

---

## 2026-07-30 — v3.0.24: Beige modaler i lyst tema og røde slettknapper

Modalvinduene («Mine kart», «Nytt turkart», «Om», «Tegnforklaring») var rene hvite i lyst tema og stakk seg ut mot hovedmenyens varme papirtone. Nytt tema-token --color-modal gir dem nå samme beige som menyen (#f6f4ea) i lyst tema — mørkt tema er uendret. «Slett alle kart»/«Slett alle ruter» er samtidig gjort om til solide røde knapper med hvit skrift (fast farge i begge tema), den destruktive motparten til de grønne handlingsknappene; lagringstelleren ligger fortsatt som linje 2.

---

## 2026-07-30 — v3.0.23: Slettknappene lesbare i lyst tema

«Slett alle kart»/«Slett alle ruter» brukte rose-300-tekst på rosa tone — i lyst tema remappes ikke 300-skyggen, så knappen ble blek rosa på nesten hvit bunn og så disabled ut. Knappene bruker nå samme nøytrale kort-flate som resten av lista (lys beige på papirtonen) og rose-200-tekst, som i lyst tema remappes til kraftig rød — samme styrke som de grønne handlingsknappene. Mørkt tema ser ut som før.

---

## 2026-07-30 — v3.0.22: Delte lenker klampes mot ekvidistanse-regelen

Mottakersiden av en delt lenke stolte på watch(minEquidistance) for å bumpe en for fin ekvidistanse — men med 8 km som default-bredde står minimumet allerede på 20 m ved mount, watchen fyrer aldri, og en lenke med eq=5 og km=14 slapp gjennom (ISOM-tette kurver + knauser på mottakerens kart). Pickeren klamper nå invite-ekvidistansen deterministisk mot den delte bredde-regelen (equidistanceRules) når lenken parses.

---

## 2026-07-30 — v3.0.21: MCP følger appens ekvidistanse-regler

MCP-serverens bygg_kart arvet mapBuilder-defaulten på 5 m ekvidistanse — et 14 km bredt turkart fikk ISOM-tette høydekurver og knauser, og mottakeren av en delt turlenke måtte vente unødvendig lenge på byggingen. Bredde-regelen fra pickeren er trukket ut i en delt modul (equidistanceRules): default er nå turkart-standarden 20 m, finere kurver må bes om eksplisitt (ISOM-sprint o.l.) og justeres uansett opp til bredde-minimumet (>2 km → 5 m, ≥4 km → 10 m, ≥6 km → 20 m). MCP-en kan fortsatt bygge større kart enn appens 16 km-tak for å dekke fra/til i én flis; en justert ekvidistanse rapporteres i svaret.

---

## 2026-07-30 — v3.0.20: Ryddigere topp i Turkart-fanen

Lag-nytt-flyten (søkefelt med GPS- og mikrofonknapp) vises nå alltid øverst i Turkart-fanen — det gamle «+ Nytt kart»-utfoldingssteget og «Mine kart»-labelen er fjernet, så kartlista følger rett under søket. Lagringstelleren (antall kart + samlet plass) er flyttet fra toppraden ned til «Slett alle kart»-knappen nederst, som egen tekstlinje («8 kart · 45.0 MB») — den vises når det finnes minst ett kart.

---

## 2026-07-30 — v3.0.19: Turnavn i delte turlenker

Delte turlenker bygde mottakerens kart som «Uten navn» — både toppbaren og 3D-visningen manglet et meningsfullt navn. Tur-lenkeformatet har fått en ny tn-parameter: MCP-serveren setter den automatisk fra vendepunktet («Rundtur Høgevarde») eller målet («Tur til …», nytt valgfritt maalNavn-felt i planlegg_rute), appens «Del rundtur» sender kartnavnet videre, og mottakerens kart bygges med navnet ferdig utfylt. Eldre lenker uten tn virker som før.

---

## 2026-07-30 — v3.0.18: Ikke rut delt tur mot terrengskjelettet

Delte turlenker (tur3dUrl fra MCP / «Del rundtur») gjenskapte ruten allerede på terreng-først-skjelettet, før «Tegner inn stier og detaljer»-fasen hadde lagt sti-lagene inn i kartet. Stifinner rutet da mot en tom graf og viste et misvisende «Fant ingen sti»-banner som ble hengende til finalize-swappen kjørte restore på nytt. Gjenskapingen hopper nå over skjelett-passet (gates på fillingInDetails) og kjører kun når det ferdige kartet med OSM-detaljer er på plass.

---

## 2026-07-30 — v3.0.17: Bredere kulturminne-korridor og strammere hastighetsvalg

Kulturminnene langs 3D-turer hentes live fra Riksantikvarens WFS på alle kart (de er ikke bakt inn i Vardåsen-kartet), men kilden dekker kun fredede arkeologiske minner — spredte data, og trigger-korridoren på 150 m mistet legitime treff like utenfor stien. Korridoren er utvidet til 250 m, samme som hentebufferen, så flere reelle kulturminner dukker opp på brukergenererte kart. Hastighetsvelgeren er samtidig strammet til tre trinn — 64×, 128× og 256× — med 128× som ny standard; 8× og 32× viste seg ubrukte i praksis.

---

## 2026-07-30 — v3.0.16: Fjellet kommer ikke lenger i veien for Følg-kameraet

Med turmål oppunder en bratt fjellside (Stetinden-testen) kunne blikkstyring i Følg-modus svinge kameraet bak fjellet — hele bildet ble fylt av baksiden og turpunktet forsvant. Klaringssjekken så bare på terrenget rett under kameraet, ikke på fjellet mellom kamera og blikkpunkt. Nå sjekkes hele siktlinjen: terrenget samples langs strekket kamera→blikkpunkt, og bryter en fjellside synslinjen løftes kameraet akkurat så høyt at den går klar — det går «brått opp» over kanten i stedet for bak fjellet, og den eksisterende kameradempingen gjør løftet mykt. Marginen tapres inn mot målet (terrenget der er rutas eget underlag), og samme klaring gjelder feature-innramming og fugleperspektiv-åpningen i Utforsk. Fri utforsking med fingeren er bevisst urørt — der styrer brukeren kameraet helt selv.

---

## 2026-07-30 — v3.0.15: Roligere Følg-kamera, samlet POI-bryter og hjem-pil ved vannet

Tre justeringer i 3D-visningen. Nål-knappen styrer nå både turpunkt-nålene OG severdighets-stoppene: slått av gir uavbrutt avspilling — ingen nedbremsing, markering eller infokort underveis, heller ikke ved scrubbing (default fortsatt på). Følg-kameraet ligger på omtrent dobbel avstand fra underlaget (220 m bak / 140 m over, nær fugleperspektiv) — raske vinkelskift i skarpe svinger ga «bilsyke» på nært hold, og høyere kamera senker vinkelfarten; pinch-zoom kan nå også trekkes lenger ut (4×). P-skiltet vises dessuten bare når start (eller mål på A→B) faktisk ER en utfartsparkering (≤ 50 m — større radius traff parkeringer turen ikke utgikk fra), og vendepunkt ved tjern eller vann får et nytt «hjem»-skilt: en 180-graders pil i bue over den oransje nåla — her snur turen, og her tar man gjerne rasten og badet.

---

## 2026-07-30 — v3.0.14: Tekst-hastigheter tilbake og Flyover-modus fjernet

Kjøretøy-emojiene fra forrige versjon brøt med appens øvrige ikonspråk og er byttet tilbake til tekst-knapper, nå med fem trinn: 8×, 32×, 64× (standard), 128× og 256× av virkelig gangfart. Flyover-modusen er samtidig fjernet fra 3D-visningen — Følg (med fingerstyrt blikk) og Utforsk dekker behovet, og tre kameravalg var ett for mye. Dronesplinen ligger igjen i motoren om modusen skulle gjenoppstå, men knappen og omtalen i Om-siden er tatt bort.

---

## 2026-07-30 — v3.0.13: Følg-modus som standard, kjøretøy-hastigheter og oransje nåler

Tre justeringer fra siste testrunde. 3D-visningen åpner nå i Følg-modus (kameraet bak turpunktet) i stedet for Utforsk — fugleperspektiv-oversikten står klar første gang man bytter til Utforsk. Hastighetsvalget er byttet fra fem talltrinn til tre kjøretøy-ikoner, siden vi holder oss «på hjul»: moped (16×), bil (64×, standard) og racerbil (256× av virkelig gangfart) — en 10 km tur spilles av på ~8, ~2 eller et halvt minutt. Og delmål/vendepunkter er nå oransje knappenåler på lik linje med start og mål, med samme avstandsoverdrivelse, i stedet for lave prikker som forsvant i terrenget.

---

## 2026-07-30 — v3.0.12: 3D dekker utvidede kart — turen går ikke i tomme lufta

På utvidede mosaikk-kart kunne en rute som gikk inn i en nabo-flise sveve i løse lufta i 3D: terrenget og teksturen dekket bare den opprinnelige flisa. Nå oppdages det når turen (med margin) går utenfor aktiv flise, og 3D-verdenen utvides til unionen av flisa og rutas utstrekning: høydedata hentes for hele utsnittet via DEM-flis-cachen (10 m-grid-alignet med kartets UTM-forankring, så alt fortsatt stemmer på centimeteren), kart-teksturen rasteriseres MED nabo-flisene (viewBoxen utvides i stedet for at ghost-flisene strippes), og rute, delmål og POI-er forskyves inn i det nye koordinatrommet. Uten nett faller utvidelsen tilbake til å plassere flisas høydedata i union-gridet — området utenfor flater til havnivå, men ruta svever aldri. Nattmodus stripper også nabo-flisenes dag-tonede relieff-bilder før mørk rasterisering.

---

## 2026-07-30 — v3.0.11: Kurver valgfrie også i 3D-nattmodus

Kurve-tvangen i nattmodus er fjernet: natt-teksturen gjenskaper det mørke temaets eget relieff (screen-blend som lysner solsidene), så terrenget er lesbart også uten vektorkurvene. «Kurver»-knappen er dermed like togglebar i natt som i dag — låsingen og tilstands-gjenopprettingen ved dag/natt-bytte er tatt bort, og kurvevalget ditt står urørt gjennom modusbytter.

---

## 2026-07-30 — v3.0.10: 3D-visningen kan åpnes fra MCP-planlagte turer

MCP-verktøyene planlegg_rute og planlegg_rundtur returnerer nå `tur3dUrl` — en dyplenke som bygger samme kartutsnitt hos mottakeren og lander rett i den immersive 3D-visningen med turen gjenskapt og valgt. Agenten kan dermed foreslå «se turen i 3D» hver gang en rute eller runde er planlagt. Lenkeformatet (ny delt modul `tour3dLink.js`, brukt av både app og MCP) utvider den eksisterende rundtur-delelenken: A→B-ruter bæres med `dlat/dlon` (pluss eventuelle via-punkter), og `v3d=1` åpner 3D-visningen automatisk etter gjenskaping — eldre rundtur-lenker parses uendret. MapView-restoren håndterer nå også A→B (spiller inn mål → start → via gjennom stifinnerens ekte tilstandsmaskin), og kartbygger-siden videresender de nye parametrene gjennom bygge-flyten. Basis-URL-en kan overstyres med `LENDE_APP_URL` for lokal utvikling.

---

## 2026-07-30 — v3.0.9: Knappenåler for start/mål og nattmodus i 3D

Start (grønn) og mål (rød, for A→B-ruter) er nå knappenåler som stikker opp fra terrenget — lavere enn POI-strålen, men med avstandsavhengig overdrivelse (opptil 5× langt unna) så de kan lokaliseres helt i horisonten. Delmål forblir gule prikker. Nålene toggles med en egen pin-knapp ved siden av «Kurver» (default på). Ny sol/måne-knapp gir nattmodus: kartet rasteriseres på nytt med appens ekte mørke tema (samme skilt- og bymasse-filtrering som ellers), himmelen blir nattemørk med mørk dis, skyene skjules, og relieffet bakes med screen-blend som lysner solsidene i stedet for å mørkne skyggene. Måne er forvalgt når appen står i mørkt tema, og høydekurvene er obligatoriske i nattmodus (kurve-knappen låses) — på nesten svart terreng er de selve lesbarheten. Dagmodus er som før standard ellers.

---

## 2026-07-30 — v3.0.8: 3D-teksturen rydder vekk flate skilt og bymasse

Kartets punktskilt ble liggende som store flate «klistremerker» på 3D-terrenget — tydeligst de blå P-skiltene på Vardåsen-testen. Nå strippes parkering (P-skiltene, ISOM 534/534u), buss- og togholdeplasser (560), toaletter (554) og bymasse-fyllet «tett bebyggelse» (522) fra SVG-en før den rasteriseres til terrengtekstur. Andre sjø-POI-er som marinaer og drikkevann beholdes, og som før gjelder ryddingen kun 3D-visningen — 2D-kartet, print og eksport er urørt. Nærmeste utfartsparkering vises fortsatt i 3D, men som den stående P-billboarden ved start/mål, ikke som flatt kartsymbol.

---

## 2026-07-30 — v3.0.7: Ærlige avspillingshastigheter i 3D

Hastighetsknappene i 3D-visningen sa 1×/2×/4×/8×, men tallene var multiplikatorer av en allerede skalert basis — «1×» var i virkeligheten 15 ganger sanntid, og ekte 1:1 gir uansett ingen mening for en virtuell tur. Nå viser knappene ærlige multiplikatorer av virkelig gangfart (4,5 km/t): fem trinn — 4×, 8×, 16×, 32× og 64× — med 16× som standard. Det spenner fra rolig gjennomgang av korte kveldsrunder til rask forhåndsvisning av lange fjellturer; en 10 km tur spilles av på ~8 minutter ved 16× og ~2 minutter ved 64×. Statistikk og gjenværende tid er upåvirket — de regnes fortsatt av ekte gangfart.

---

## 2026-07-30 — v3.0.6: Vogn-kameraene i 3D panorerer ut og lar deg styre blikket

Følg og Flyover er nå ekte «vogn-kameraer»: de følger ruta automatisk mens turen spilles av, men brukeren styrer blikket selv underveis. Én-finger-drag vrir kameravinkelen — i Følg orbiterer kameraet rundt turpunktet (sfærisk parametrisering rundt den rullende «vogna»), i Flyover snur man hodet fra dronen — og pinch justerer nær/fjern. Blikk-offsetene nullstilles ved modusbytte, og den eksisterende dempingen glatter alle justeringer. Begge modusene er også panorert lenger ut som standard, så omgivelsene rundt ruta synes: Følg-kameraet ligger på 110 m avstand / 70 m høyde (fra 60/35), og Flyover-dronen flyr på 130 m med 55 m sideforskyvning og romsligere terrengklaring, med blikkpunkt lenger fram. Om-sidens 3D-avsnitt er oppdatert med fugleperspektiv-åpningen, blikkstyringen, tidsakse-spoling, turmarkørene og kurve-knappen.

---

## 2026-07-30 — v3.0.5: 3D åpner i Utforsk-modus med fugleperspektiv

3D-visningen åpnet tidligere i Følg-modus med kameraet lavt bak startpunktet — man så terreng, men ikke turen. Nå er Utforsk standardmodus, og åpningsposen er et nesten-fugleperspektiv: kameraet plasseres høyt bak startpunktet, vendt mot rutas tyngdepunkt, med avstand skalert etter rutas utstrekning og klaring mot terrenget under. Dermed ligger hele ruta og terrenget foran deg idet visningen åpner — full oversikt før du trykker Play, drar i tidsaksen eller bytter til Følg/Flyover. Ved svært kompakte rundturer (tyngdepunkt oppå startpunktet) brukes startretningen på ruta i stedet, så posen aldri degenererer.

---

## 2026-07-30 — v3.0.4: 3D bruker alltid mykt relieff uansett 2D-stil

Relieff-stilen «Skarp (vektor)» tegner relieffet som diskrete tone-bånd-polygoner i 2D-kartet — rasterisert til 3D-terrengtekstur ble båndene til flate grå flekker utover terrenget (tydelig på Rondvassbu-testen). Nå strippes vektor-relieffet fra SVG-en før teksturen bygges, og det myke bilde-relieffet bakes inn i stedet: 3D-visningen bruker altså alltid «Mjuk (bilde)»-stilen, uansett hva brukeren har valgt for 2D-kartet. Valget i 2D er uendret — byttet gjelder kun 3D-teksturen. De to stilene deler element-id i kartet (`hillshade-layer`), så strippingen skiller på elementtype: vektor-varianten er en gruppe med polygoner og fjernes, bilde-varianten er et enkelt `<image>` og beholdes som før.

---

## 2026-07-30 — v3.0.3: 3D-teksturen slipper kartets innbakte høydekurver

Høydekurvene vistes dobbelt i 3D: én gang uskarpt som del av den rasteriserte kartteksturen, og én gang som skarpe vektorlinjer — og «Kurver»-knappen påvirket bare vektorlaget, så terrenget hadde kurver selv når laget var slått av. Nå strippes kartets `kontur`-lag (inkludert de nestede kurve- og kurvetall-gruppene, som krever balansert skanning i stedet for non-greedy regex) fra SVG-en før den rasteriseres til terrengtekstur. Vektorkurve-laget er dermed eneste kurvekilde i 3D: knappen styrer faktisk kurvene, og terrenget står renere med bare relieff, vann, vegetasjon og stier når laget er av. 2D-kartet og eksportene er uberørt.

---

## 2026-07-30 — v3.0.2: Dra-bar tidsakse i 3D og tydeligere høydekurver

Tidsaksen i 3D-visningen er nå en slider: dra fingeren fram og tilbake langs turen, så følger kameraet med (i Følg- og Flyover-modus), posisjonsmarkøren og statistikken oppdateres fortløpende, og severdigheter du drar deg forbi dukker opp som infokort med markering i terrenget. Når du slipper, forblir avspillingen pauset — Play fortsetter derfra. Høydekurve-laget er samtidig gjort tydeligere: siden kurvene uansett ligger bakt inn i kartteksturen var effekten av å slå på vektorkurvene knapt synlig, så laget er nå PÅ som standard, og linjene tegnes tykkere (ekte pikselbredde via three sitt Line2-linjesystem — vanlig WebGL-linje er låst til 1 px) med kraftigere indekskurver. «Kurver»-knappen skrur fortsatt laget av og på.

---

## 2026-07-30 — v3.0.1: 3D-terrenget får kartet, himmel og turmarkører

3D-visningen så ut som et grått månelandskap fordi kart-teksturen aldri ble rasterisert: vieweren fikk SVG-strengen fra en variabel som aldri ble tilordnet, rasteriseringen feilet stille og reserveløsningen (grå hillshade) tok over. Nå gjenbrukes eksport-markupen (tema baket inn, uten kolofon), så terrenget drapes med selve ISOM-kartet — blå innsjøer og fjorder, kremfarget mark, stier og hovedveier. Rundt kartet er det kommet atmosfære: gradient-himmel fra lys horisont til blå senit, drivende prosedurale skyer og avstandsdis som mykner horisonten. Startpunktet vises som grønn prikk, målet som rød (A→B-ruter), delmål/vendepunkter som gule, og nærmeste utfartsparkering ved start — og ved mål for A→B-ruter — markeres med et «P»-skilt i terrenget. I tillegg kan høydekurver legges som vektorlinjer i terrenget via en «Kurver»-knapp i toppraden (default av, bygges først når den slås på).

---

## 2026-07-29 — v3.0.0: Immersiv 3D-visning av tur

Ny hovedfunksjon: når en rute er valgt med stifinneren eller en rundtur er planlagt, dukker en «3D»-knapp opp ved startpunktet (og i rutepanelet) som åpner turen som en fullskjerm 3D-opplevelse. Terrenget bygges i sanntid med Three.js fra kartets lagrede Kartverket-høydemodell, og selve ISOM-kartet rasteriseres og drapes over som tekstur — 3D-landskapet ser altså ut som kartet du kjenner, uten ortofoto. Turen spilles av langs ruta med play/pause, hastighetsvalg og tre kameramoduser: Følg (kamera bak turpunktet), Flyover (filmatisk lavtflyvende drone langs en glattet kameraspline med terrengklaring) og Utforsk (fri rotasjon/zoom). Underveis fungerer severdigheter som hendelser på tidslinjen: tjern, topper, naturreservater og steder fra kartets egen navneindeks (virker offline), pluss NVEs vannmålestasjoner med siste vannføring/-temperatur og Riksantikvarens fredede kulturminner over nett — kameraet bremser, svever ved featuren og viser et infokort før turen fortsetter. Et HUD viser høyde, kilometer gått og igjen, stigning og gjenværende tid (Naismith), i både portrett og landskap. 3D-modulen (inkl. three) ligger i en egen lazy chunk som varmes i service worker-cachen ved første kartåpning på nett, så funksjonen virker offline etterpå; kart uten ekte høydedata får en forklarende tom-tilstand. Om-siden har fått et eget avsnitt om funksjonen.

---

## 2026-07-29 — v2.4.30: Utrygg myr kan skilles fra fast i alle temaer

De seks monokrome temaene flatet myra til én solid farge. Fast myr (308) og utrygg myr (309) skilles KUN av rastertettheten, så et flatt fyll gjorde dem praktisk talt identiske — de to fargene lå så nær hverandre at forskjellen bare var en knapt merkbar valørendring. På et turkart betyr det at utrygg myr ikke kunne skilles fra fast, som er nettopp den regresjonen den eksisterende testen verner Mørk mot. Nå bruker alle temaene rasteret, med strekfargen hentet fra temaets egen vann-kulør på omtrent to tredjedeler av åpent vanns valør, slik Mørk fikk i forrige versjon. Tettheten er urørt, så forskjellen mellom fast og utrygg er tilbake i alle åtte temaer.

Testen som vernet Mørk er utvidet til å gjelde alle temaer: ingen tema får sette flatt fyll på 308 eller 309, og hvert tema må sette en myr-strekfarge som ikke er lys-modus' cyan. Verifisert visuelt ved å rendre fast og utrygg side om side i alle åtte temaer gjennom den ekte `data-iso`-CSS-veien.

---

## 2026-07-29 — v2.4.29: Punktsymboler og myr-raster følger mørke temaer

Bom, bro/klopp, steinblokk, hule og gruve var hardkodet `#000` og forsvant derfor helt i alle mørke temaer — markene lå der, men var usynlige mot bakgrunnen. Kirkekorset hadde samme problem i dobbel forstand: sort kors bak en hvit halo, altså akkurat samme idiom som stedsnavnene hadde før forrige versjon. De seks rene blekk-markene tegner nå med `currentColor` og arver `color` fra kartroten, som hvert tema setter via `--sym-ink`; kirkekorset følger blekket mens haloen følger `--sym-paper` og smelter inn i temaets bakgrunn i stedet for å gløde. Farger som er semantiske og ikke dekorative er bevisst holdt utenfor: de blå skiltbrikkene med hvite piktogrammer (P, buss, WC), IALA-kodingen på sjømerker (sort/gult) og veiskilt-fargene er konstante på tvers av temaer, som ekte skilt.

Myr-rasteret i Mørk var låst til lys-modus' skarpe cyan (`#0099cc`), som lyste kaldt mot den mørke bakgrunnen. Mønster-farger kan nå themes per mønster, og Mørk setter en dempet myrblå som ligger tydelig under åpent vann i valør. Poenget med å farge streken og ikke fyllet er at fast myr (308) og utrygg myr (309) skilles KUN av rastertettheten — et flatt fyll ville gjort utrygg myr umulig å skille fra fast, som er en sikkerhetsregresjon på et turkart. Den eksisterende testen som verner om det står urørt, og har fått et motstykke som krever at strekfargen themes.

Teknisk detalj som er verdt å vite for senere: `var()` virker ikke i SVG-presentasjonsattributter. Mønster- og symbolfarger som skal kunne themes legges derfor som inline `style`, med fallback-fargen igjen i attributtet. For punktsymboler plassert med `<use>` er `currentColor` den pålitelige veien, siden innholdet klones til et shadow-tre der arvede egenskaper slipper gjennom. Begge veier er verifisert ved å lese faktiske malte piksler i Chromium, ikke bare beregnet CSS. Lys tema er bit-identisk som før.

---

## 2026-07-29 — v2.4.28: Lesbare navn og dempede hytter i mørke temaer

Stedsnavn i mørke kart-temaer var nesten-sort skrift (`#161616`) under en 1,2 mm hvit halo. Halogloen er tykk nok til å dominere bokstavene, så navnene leste som hvit skrift med mørk kjerne — og alle 55 stedsnavnene på et typisk kart lyste som klistremerker oppå det mørke underlaget. Årsaken var at `stedsnavn` aldri lå i katalogens `labels`-liste i det hele tatt, så ingen av de sju mørke temaene kunne nå den, selv om `symbolizer.js` hadde variablene klare nettopp for at temaene skulle overstyre dem. Samme hull gjaldt `omrade-navn`, `hytte-navn` og `naturreservat-navn`. Alle fire er nå farget per tema med nær-hvit skrift og halo i temaets egen bakgrunnsfarge, slik at gloen smelter inn i stedet for å ramme inn. Toppnavn og høydekurver beholder den gule/røde skriften si urørt.

Vann-labels er målt mot hver sin bakgrunn i stedet for gjettet. Bare Curves faller under 4,5:1 (innsjønavn 4,09:1, moh-tall 3,19:1, dybdetall 3,63:1); de er løftet i lyshet innenfor samme blå kulør, mens de øvrige seks temaene ligger på 5,05–11,46:1 og er urørt. Områdenavn holdes bevisst dempet rundt 5:1 og ikke nær-hvit: de er uppercase med letter-spacing, og i lys-katalogen er de den svakeste labelen av alle — feilen var gloen, ikke mørkheten.

Små bygg under 500 m² — hytter, uthus, garasjer — ble tegnet med Kartverket-stil hvitt fyll og sort omriss også i mørke temaer, fordi de to variablene `--iso-521-small-fill/stroke` ikke er ISOM-kodenavn og derfor aldri ble satt av noe tema. På et hyttekart ga det et teppe av lysende hvite ruter. Hvert tema setter dem nå i sin egen bygnings-idiom, med omtrent halve den visuelle vekten av et stort bygg. To nye tester krever full label- og småbygg-dekning i alle temaer, så samme hull ikke kan oppstå stille igjen.

Til sist blinket kratt, hugstfelt og strand tilbake til lys-modus-farger i ~200 ms under hver pinch-zoom: gest-regelen bakte inn en flat lys farge som var mer spesifikk enn den tema-styrte regelen. Den går nå gjennom samme tema-variabel. Myra i Mørk er bevisst rørt: 308 fast og 309 utrygg skilles kun av mønster-tettheten, og en flat farge på begge ville gjort utrygg myr umulig å skille fra fast.

---

## 2026-07-29 — v2.4.27: Hamburgeren blir liggende — og animerer

Meny-knappen skifter nå faktisk fra tre streker til et kryss når hovedmenyen åpnes, i stedet for å hoppe rett til krysset. To ting sto i veien, og ingen av dem var z-index. Knappen ble flyttet fra toppraden til `<body>` i samme øyeblikk som menyen åpnet — og å flytte et element i DOM-en kobler det fra dokumentet og kansellerer alle løpende CSS-transisjoner, så animasjonen ble avlyst før den fikk begynne. Nå monteres knappen én gang i `<body>` og blir liggende der, alltid `fixed` på koordinatene til en plassholder som holder plassen i toppraden. Åpning endrer da bare klasser på strekene, og siden knappen permanent bor utenfor toppradenes stacking contexts virker z-[205] som tenkt: over backdrop og skuff, under modalene.

Selve animasjonen er også skrevet om. Den gamle CSS-en byttet `top`/`bottom` momentant og animerte bare rotasjonen, så øverste strek teleporterte til midten og roterte etterpå. Nå er alle tre strekene sentrert og spredt med `translateY` i samme transform-liste som rotasjonen, så spredning og rotasjon interpoleres sammen til et rent kryss. Midtstreken fader og krymper. `prefers-reduced-motion` hopper over hele bevegelsen.

---

## 2026-07-29 — v2.4.26: Ryddet i info-elementene over turkartet

Den svarte attribusjons-boksen nede til høyre i turkartet er borte. Den holdt fire linjer med provenens — ISOM-variant, DEM-kilde og -oppløsning og dybde-kilde — som ingen leser mens de går, men som lå og dekket kartet hele tiden. ODbL-kreditten «© OpenStreetMap-bidragsytere» må stå på kartet, og ligger nå som en egen liten linje under linjalen nede til venstre, i samme boks.

Resten av provenensen er flyttet øverst i infopanelet (langtrykk i kartet, eller Info-knappen), rett under målestokk og ekvidistanse som allerede står der: én linje med ISOM-variant og DEM-kilde. Dybde-advarselen har fortsatt sin egen uthevede linje — når Sjøkart-WFS faller stille tilbake til DEM-estimatet, skal det ikke være mulig å overse at dybden er gjettet og ikke kan navigeres etter.

---

## 2026-07-29 — v2.4.25: Snarvei til mørkt turkart i hovedmenyen

Hovedmenyen har fått bryteren «Turkart i mørkt tema» rett under Lyst/Mørkt/Auto, av som default. De tre knappene styrer appens chrome — menyer, skuffer, knapper — mens den nye bryteren gjelder kartflaten, og gjør det samme som å velge «Mørk» under Innstillinger → Tema. Det er én og samme tilstand: velger du Mørk i Tema-fanen, står bryteren på, og slår du den av i menyen, hopper Tema-fanen tilbake til Lys (ISOM). Bryteren er to-tilstands, så «av» betyr alltid kartets standardpalett — også om du sto på Sepia eller Petrol.

Kart-temaet bor nå i en delt `useMapTheme` (localStorage `lende-map-theme`) i stedet for i MapViews lokale tilstand. Det er en bevisst utvidelse: valget overlever at appen lukkes, som alle andre innstillinger i appen gjør, og bryteren i menyen ville ellers ikke betydd noe fra forsiden der ingen kart er åpnet. Foretrekker du at kartet alltid starter lyst, si fra — da gjør vi tilstanden økt-lokal i stedet.

---

## 2026-07-29 — v2.4.24: Én grønn boks, ikke to

Nasjonalpark-faktaboksen fra v2.4.23 dupliserte informasjon: trykker du inne i en nasjonalpark, svarer Naturbase-oppslaget med samme park, og da sto to grønne bokser med samme navn, vernedato og forvaltningsmyndighet rett over hverandre. Naturbase-kortet er det rikeste av de to — det har observerte rødlistearter og leksikon-lenke i tillegg — så det er faktaboksen som viker. Parken lukes bort på Naturbase-ID (VV…) når den finnes, ellers på normalisert navn, siden Naturbase kaller parken «Rondane» med verneform «nasjonalpark» der OSM kaller den «Rondane nasjonalpark».

Faktaboksen er beholdt for de to tilfellene den er alene om: kartet dekker en park, men punktet du trykket på ligger utenfor parkgrensa — og Naturbase er utilgjengelig, altså offline på tur, der det bundlede datasettet er eneste kilde. Under selve Naturbase-oppslaget holdes boksen igjen, så den ikke blinker forbi og blir byttet ut et sekund senere.

---

## 2026-07-29 — v2.4.23: Nasjonalpark-faktaboks, og verneområde-kortet slutter å forsvinne

Nasjonalparker vises nå som en faktaboks i infoskuffen — parkens navn (med samisk parallellnavn der det finnes), verneform, vernedato, forvaltningsmyndighet og lenke til Naturbase faktaark, i samme grønne drakt som verneområde-kortet. Boksen henger på ARKET, ikke på long-press-punktet: dekker en park hele eller deler av kartet, står den der. Parken tegnes bevisst ikke — de er 20–3400 km², så en overlay ville enten dekket hele arket i flatt grønt eller (som før) blitt kuttet av areal-vakten på 200 km² uten at noen fikk vite det. Nasjonalparker er dermed heller ikke lenger ISOM 520, og får ingen navne-label i kartet.

Oppslaget er lokalt. `scripts/build-nasjonalparker.js` henter alle 43 norske parker fra OSM (Naturbase-importen bærer `ref:naturvern`, `naturbase:url`, `operator` og `start_date`) i CI, forenkler grensene til ~150 m og skriver `public/data/nasjonalparker.json` — 35 kB gzip, lastet ved behov. Alternativet, et Overpass-oppslag ved kartbygging, ble forkastet: bbox-filteret treffer ikke en park man står midt inne i (Rondvassbu i Rondane ga null treff), `is_in` retter det men konkurrerer om klientens Overpass-slots (1–3 s alene, over 12 s i skyggen av hovedspørringen) og får speilet openstreetmap.fr til å svare 504. Lokalt oppslag virker i tillegg offline og gjelder kart som allerede er bygget.

Verneområde-kortet hadde en egen feil: `identify`-kallet hentet HELE polygonet, og for detaljrike områder som Grunnvatnet naturreservat (3600+ grensepunkter, og punktet treffer både reservat, Ramsar-område og restriksjonssone) kunne svaret bli så tungt at 7 s-taket løp ut — da forsvant hele den grønne boksen, selv om punktet lå midt i reservatet. Kortet hentes nå uten geometri; ringene kommer etterpå i bakgrunnen, der de faktisk brukes (GBIF-artstellingen, som uansett faller tilbake på en bbox). Taket er hevet til 12 s, og tjeneste-feil logges i stedet for å bli slukt. Samtidig fikk ID-mønsteret med `naturvernId`, Naturbase sitt eget feltnavn — uten det falt faktaark-lenka bort på alle verneområder.

Boksen bruker et eget fjell-ikon, ikke det offisielle nasjonalpark-merket: merket er varemerkebeskyttet og kan ikke brukes i Lende.

---

## 2026-07-29 — v2.4.22: Veitunneler tegnes som stiplet rød linje

Veier i tunnel ble tegnet nøyaktig som veier i dagen — full farge med sort casing — så en fjelltunnel så ut som en vei over toppen, og kartet fortalte ikke hvor traseen faktisk går under bakken. Nå følger tunnelene UT.no-/Norgeskart-konvensjonen: `mapBuilder` skiller tunnel-segmenter (`tunnel`-tag ≠ `no`) ut i egne path-buckets merket `data-tunnel="yes"`, og symbolizeren skjuler den sorte casingen og stipler veifargen. Resultatet er en stiplet rød/oransje linje i veiens egen vekt, akkurat som overflateveien den henger sammen med, bare åpenbart underjordisk.

Gjelder motorvei (501), hovedvei (502), småvei (503) og skogsbilvei (504); jernbane (515) har fra før sin egen tunnel-stil med fantomlinje og portal-streker. Dash-lengden utledes fra strekbredden med et gulv på 0,7 mm, godt over sti-stiplingen (505 = 0,36 mm), så en tunnel aldri forveksles med en sti ved utzoom. Bucket-nøkkelen bærer tunnel-flagget, så sammenslåingen per grid-celle er intakt og DOM-tallet uendret.

---

## 2026-07-28 — v2.4.21: Kolofonen vokser med arket

Kolofonen fra v2.4.20 var lagt ut i faste print-mm, og det gjorde den til en flekk på store kart: samme boks som dekker 16 % av bredden på et 4 km ark er nede på 5 % på et 9 km ark, for arket blir større mens boksen står stille. I PNG-eksport, der hele arket vises på én skjerm, var den knapt synlig. Kolofonen skalerer nå med kartstørrelsen etter samme kurve som symbolizeren bruker på stedsnavn — `clamp(widthM / 4000, 1, 3)` — så den holder omtrent konstant andel av arket uansett kartstørrelse: målt i Chromium er boksen 18,3 % av bredden både på et 4,1 km og et 9,2 km kart, mot 16 % og 5 % før. Grunnstørrelsen er samtidig hevet ~40 % (hovedtekst 2,4 → 3,4 mm), siden den var i det minste laget også på referanse-kartet.

Selve linjalen er unntaket som ikke skaleres: den ER avstanden. Streken tegnes alltid nøyaktig `groundM` bruker-enheter lang (1 enhet = 1 m), og skalering skjer ved å velge en LENGRE rund bakke-avstand — vinduet for akseptabel strek-lengde vokser med `k`, så et større ark får «1 km» der et lite får «500 m». En egen test slår fast at strekens bredde er lik den oppgitte avstanden for fire kartstørrelser, så dekor-skalering aldri kan snike seg inn i målestokken. For små kart går en sikkerhetsventil andre veien: boksen får aldri legge beslag på mer enn 45 % av kartbredden, og krymper typografien om nødvendig.

---

## 2026-07-28 — v2.4.20: Linjalen er bare en linjal — og PDF-en får en kolofon

Linjal-boksen nederst til venstre på kartet bar to tekstlinjer den ikke trengte: «print 1:10 000» og «Høydekurver pr 5 m». Det er tall du slår opp én gang, ikke tall du følger mens du går, og de gjorde boksen nesten tre ganger så høy som selve linjalen. Nå står boksen med bare strek og lengde, og de to opplysningene har flyttet til punkt-skuffen — på linjen rett under koordinatene og kopier-knappen, der resten av kart-fakta allerede bor. Samtidig tegnes linjalen i `currentColor` istedenfor hardkodet hvit; på lyst tema er boksens bakgrunn hvit, så den hvite streken var usynlig.

En eksportert fil har ingen app rundt seg, og der er de samme tallene tvert imot nødvendige. Ny `src/lib/mapColophon.js` baker en kolofon nederst til venstre i kart-SVG-en: linjal med kvart-tikker, størrelsesforhold, ekvidistanse og «Så i lende · <kartnavn> · <dato>». Den ligger i den DELTE eksport-markupen, så alle fire utgangene får den — .svg, .png, PDF og «Skriv ut». Alt er lagt ut i print-mm som regnes om til bruker-enheter med `scaleDenom / 1000`, så boksen får samme fysiske størrelse på arket uansett kartstørrelse og målestokk — verifisert i Chromium: 4 mm marg er 4 mm, og en 25 mm linjal er 25 mm. Merk at CSS-`mm` IKKE kan brukes til dette: en mm inne i SVG-innhold er 96 dpi-basert (1 mm = 3,78 bruker-enheter) og blir 0,378 mm på papiret ved 1:10 000, så kolofonen bruker utelukkende unitless tall. Datoen er `meta.generated` (da kartet ble bygd), med eksport-tidspunktet som fallback — de innebygde kartene har ikke feltet, og et udatert ark er dårligere enn et datert. Kolofonen legges inn rett før siste `</svg>` og lar markupen være urørt hvis viewBox-en mangler — en eksport skal ikke kunne feile på grunn av en kolofon.

---

## 2026-07-28 — v2.4.19: Bunn-skuffene deler maksbredden med modalvinduene

Skuffene som glir opp fra bunnen av viewporten strakte seg fortsatt i full bredde, så på en bred skjerm ble kulturminne-info, målestasjons-info, punkt-menyen, høydeprofilen, FAB-panelene, kart-innstillingene og hele ruteplanleggerens skuff liggende som en stripe over hele skjermen — samme lesbarhetsproblemet som modalvinduene fikk løst forrige økt, og i tillegg dekket de unødig mye kart. Alle skuffene bruker nå én felles regel, `.drawer-shell` i `style.css`: full bredde på mobil og stående nettbrett, men aldri bredere enn 700 px, midtstilt. Regelen virker også for skuffene som er ankret med `absolute inset-x-0` (ruteplanleggeren og kart-innstillingene på mobil), fordi auto-margininene deler restplassen når posisjonen er over-bestemt. Over 700 px får skuffen også sidekanter (1 px, farge arvet fra dens egen `border-<farge>`-klasse) så panelet leses som en avgrenset spalte når det ikke lenger går fra kant til kant — under 700 px er de utelatt, der ville de bare blitt hårstreker ute i skjermkanten. Kart-innstillingene på desktop (≥768 px) er urørt — den er et høyrestilt side-panel med dragbar bredde, ikke en bunn-skuff.

---

## 2026-07-28 — v2.4.18: Hamburger-animasjonen blir ikke lenger dekket av skuffen

Hamburger-knappens streker→kryss-animasjon forsvant midtveis, fordi hovedmenyen glir inn OVER knappen. En høyere z-index på knappen alene hjelper ikke: den ligger inne i visningenes topprader, som har sine egne z-index-er og dermed sine egne stacking contexts — et barn kan ikke klatre ut av forelderens kontekst. Mens menyen er åpen flyttes derfor SAMME knapp-element til `<body>` med fixed posisjon (Vue `Teleport` med `disabled`), målt til plassen den sto på rett før åpningen, så den ser ut til å stå helt stille mens panelet glir inn under den — og CSS-transisjonen på strekene fortsetter uavbrutt gjennom flyttingen, siden elementet gjenbrukes. Plassholderen holder plassen i toppraden i mellomtiden. Skuffens egen X er fjernet: hamburgeren ER lukkekontrollen, og to kryss ved siden av hverandre var uansett en for mye. Laget er z-205 — over skuffen (201) og backdropen, men under modalene (210/211), ellers hadde knappen flytt oppå «Om Så i lende» og dekket tittelen på mobil.

---

## 2026-07-28 — v2.4.17: Skjøtene mellom kartfliser, blokkmark-mønsteret og midtstilt forside

Relieffet spratt i styrke fra flis til flis, og det hadde en konkret årsak: DEM-oppløsning velges PER FLIS. Proben er 10 m (fine konturer) eller 20 m, og for fine kart forsøkes en oppgradering til 2/3/5 m som faller tilbake til proben når nettet svikter — så to nabofliser bygget på ulikt tidspunkt kunne ende på f.eks. 10 m og 20 m over samme terreng (synlig i «Mine kart»: «DEM 10 m» ved siden av «DEM 20 m»). Et grovt rutenett glatter terrenget, så skråningen målt over ÉN celle blir systematisk mindre, og relieffet flatere. Skyggingen måler nå skråningen over en fast basislinje på 20 m bakke uansett rutenett, så begge fliser er enige der terrenget er det. Samtidig er en gammel kant-feil rettet: gradienten ble alltid delt på to celler, også der kant-klampingen bare ga én, så ytterste rad og kolonne fikk halvert skråning — en systematisk lysere stripe rundt hver flis, og en dobbel lys stripe der to fliser møttes. Nå deles det på faktisk avstand mellom prøvene. Den hårfine søm-streken i vektor-innholdet er angrepet med at hver spøkelses-flis blør 0,5 m ut over cellen sin (0,05 mm på trykk): en nested `<svg>` klipper på nøyaktig samme koordinat som naboen, og ved ikke-heltallig zoom havner klippekanten midt i en enhetspiksel som ingen av sidene dekker helt — nå overlapper de i stedet, og flisas egen bakgrunn er strukket med så sonen ikke står transparent. I tillegg: ISOM 210 «Blokkmark» har vært et HELT TOMT mønster, fordi trianglet — mønsterets eneste element — fikk «mm»-enheter i `points`, som SVG ikke tillater der; koordinatene konverteres nå til bruker-enheter, og trianglet tegnes. Til slutt er forsiden lagt i en midtstilt spalte med samme maksbredde som modalene (700 px) med scroll i siden, og «Flere valg» i Mine kart-modalen åpner Nytt turkart som modal i stedet for å navigere bort og lukke menyen.

---

## 2026-07-28 — v2.4.16: Alle menyens sider er modalvinduer

Fortsettelsen av v2.4.15: nå åpner hele hovedmenyen modalvinduer i stedet for å navigere bort. «Mine kart», «Mine ruter» og «Nytt kart» er med — så menyen aldri lukker seg, og du slipper å finne veien tilbake. Det krevde at innholdet ble skilt fra siden det bodde i: `MapLibrary` (fane-veksler, Mine kart med lag-nytt-flyten, Mine ruter med del/stjerne/sortering) er trukket ut av MapHomeView, og `MapPickerContent` (søk/GPS, senter, bredde, ekvidistanse, format, forhåndsvisning) ut av MapPickerView. Begge deles nå mellom ruten og modalen, så det finnes én implementasjon — ikke to som glir fra hverandre. Forsiden består som før: den er boot-målet ved app-start, og fanen speiles fortsatt mot `?tab=kart|rute` så delte lenker og refresh lander riktig. Ruten `/nytt` består også, fordi den er inngangen for delte kart-lenker (`?share=…`). Til slutt fikk forsidens toppbar en tittel — «Så i lende» — så stripen leses som en header i stedet for en rest: hamburgeren sto alene i et tomt felt, men kan ikke bare fjernes, siden den ER inngangen til menyen på forsiden.

---

## 2026-07-28 — v2.4.15: Menyens sider er modalvinduer, og GPS-varselet er klikkbart

«Om appen» og «Tegnforklaring» var egne ruter. Å åpne dem lukket hovedmenyen, veien tilbake gikk via nettleserens tilbake-knapp, og sidene arvet en vestigial header med et hamburger-ikon øverst til venstre som ikke hørte til noe sted. Nå er de modalvinduer oppå den åpne menyen: ESC eller X lukker, og du lander i menyen slik du forlot den — uten rute-endring. Begge deler et nytt modal-skall (`AppModal`) med felles ramme, fokus-håndtering og bredde: full bredde på mobil og stående nettbrett, men aldri bredere enn 700 px, siden en tekstspalte over hele en bred skjerm er ulesbar. Innholdet er trukket ut til `AboutContent`/`LegendContent` og deles med rutene `/om` og `/tegnforklaring`, som består for deep-lenker og offline-kravet. Escape håndteres av menyen, som eier begge lagene og derfor lukker det øverste først — to uavhengige lyttere ville lukket både modalen og menyen på samme tastetrykk. Samtidig: GPS-varselet «Unøyaktig posisjon» gikk i full bredde, så lukke-krysset lå rett under FAB-knottene og advarselen var umulig å bli kvitt på en maskin uten ekte GPS (de fleste laptoper triangulerer på wifi og treffer sjelden bedre enn ±100 m, så den sto der hele tiden). Det følger nå samme `right-20` + maksbredde som de tre andre bannerne i samme fil, og krysset er klar av knottene.

---

## 2026-07-28 — v2.4.14: Kanthåndtakene rører ikke kartet lenger

Flise-utvidelsen føltes som hopp og sprett. To ting i forhåndsvisningen sto for det, og begge er fjernet. Den skalerte kartet ned for å få hele det kommende arket inn i viewporten, og satte det tilbake ved slipp — med åtte håndtak langs arkkanten ble hver stryking over kanten en serie zoom-ut/zoom-inn. Og den tegnet mørkegrå spøkelsesceller for flisene trykket ville hente: kart-transformen animeres over 200 ms mens de cellene er absolutt-posisjonerte og hopper rett til sluttkoordinatene, så på mobil — der trykk-og-hold ER hele interaksjonen — lå de grå feltene oppå det ennå ikke ferdig-animerte kartet i stedet for utenfor det. Nå står kartflaten helt stille: forhåndsvisningen er knappen som vokser og pilla «Vest i lende +1», ingenting males i kartet, og «+N» sier fortsatt presist hva trykket koster. Fjerningen tok med seg et helt problemkompleks — da arket flyttet seg, gled håndtaket vekk under en stillestående peker, nettleseren fyrte pointerenter/-leave på layout-flyttingen, og visningen blinket i en løkke; det krevde peker-sporing som nå er borte og erstattet av vanlig pointerenter/-leave.

---

## 2026-07-28 — v2.4.13: Kanthåndtak i stedet for kompassroser, og ryddet hovedmeny

To design-endringer fra samme handoff. **Kanthåndtakene**: de åtte kompassrosene som utvidet kartet lå som SVG inne i kartflaten, med permanente «Nord i lende»-etiketter som konkurrerte med terrenget. De er nå åtte runde, gjennomsiktige knapper med pilikon som sitter på ARKETS kant utenfor kart-transformen — knapp, hårlinje og pille holder ekte skjermstørrelse uansett zoom, mens ankeret følger arket når det vokser, panoreres eller roteres (pila roterer med, så den alltid peker mot kanten den utvider). Treffområdet er 48 px for hansker. Ved hover, tastaturfokus eller trykk-og-hold vokser knappen, retningsnavnet og den faktiske kostnaden vises («Vest i lende +1» — samme filtrering som byggingen bruker, så allerede bygde fliser er ikke med), spøkelsesceller markerer hver flis trykket henter, og arket skalerer ned så hele det kommende utsnittet er synlig før du slipper. Nedskaleringen settes tilbake når du slipper. **Hovedmenyen** er ryddet i tre nivåer: modus (Turkart / Turplanlegger) er en segmentbryter helt øverst i stedet for et menyvalg midt i lista, og innholdet under følger modusen; primærvalgene er kort med antall og undertekst («12 lagrede · sist Håøya i går»); de fire kartsnarveiene er blitt chips som bare finnes når et kart er åpent; og tekststørrelsen er tre samtidige valg (100/125/150) som skalerer skuffen umiddelbart i stedet for en usynlig syklus. Menyen har fått handoffens egen varmere palett — grønt brukes kun til aktivt valg og «legg til».

---

## 2026-07-28 — v2.4.12: Gang- og hengebroer vises nå

Fotgjenger- og sykkelbroer (inkludert hengebroer) dukket ikke opp på kartet — f.eks. brua over Bondivannet ved Vardåsen manglet helt. Årsak: ordinære `footway`/`cycleway` er bevisst filtrert bort fra turkartet (v8.9.24, for å unngå fortaus-rot), men det tok også med seg bro-spennene, som aldri ble hentet fra Overpass og dermed aldri tegnet. Nå hentes footway/cycleway som ETT unntak når de er broer (`bridge` satt og ≠ `no`), og spennet klassifiseres som sti (505) så det leses som en stiplet kryssing med bro-parapetene (509) — akkurat som sti-broer alltid har blitt tegnet. Hengebroer (`bridge=suspension`) dekkes av samme regel. Ordinære fortau/sykkelstier faller fortsatt bort, så kartet forblir rent. Gjenbruker det eksisterende «Bro»-laget — ingen ny toggle.

---

## 2026-07-28 — v2.4.11: Fjernet trigonometriske punkter

Trigpunkter (ISOM 113) er fjernet helt fra Lende. Bakgrunn: OSM har nesten ingen `man_made=survey_point` i Norge (~1 pr 75 km²), og Kartverkets fastmerke-data finnes bare som WMS-raster — ingen live vektortjeneste som lar seg koble inn i den vektorbaserte kart-pipelinen uten en egen bake-jobb. Symbolet dukket derfor praktisk talt aldri opp, så vi slutter å reklamere for det. Fjernet: klassifiseringen (`isTrigPoint` + ISOM 113 i symbolizer), Overpass-henting av survey/geodesic-noder, trig-bucket/render/lag-wiring i kartbyggeren, peak/trig-overlappen (topper som også var fastmerker viste trekant — nå alltid vanlig topp-prikk), «Trigpunkter»-laget i kartlag-menyen, katalog- og symboldefinisjonen, og trigpunkt-prøven fra Tegnforklaring-siden. Ingen andre symboler påvirkes.

---

## 2026-07-28 — v2.4.10: Veiramper ut av rundkjøringer + ryddet tegnforklaring

Rundkjøringer og planskilte kryss i OSM kobler til hovedveien via `*_link`-ramper (f.eks. `primary_link`), og Lende hverken hentet eller tegnet disse — så avkjøringen ut av rundkjøringen forsvant og veien så ut til å stoppe i ringen (rapportert Jarlsberg-krysset fv300/fv308 i Tønsberg). Nå hentes `motorway_link/trunk_link/primary_link/secondary_link/tertiary_link` i Overpass-spørringen og tegnes som sin foreldre-klasse (ISOM 501/502/503). Samtidig er hjelpekurve (ISOM 103) og skråstrek (ISOM 104) fjernet fra Tegnforklaring-siden — Lende genererer dem ikke, så prøvene var villedende. Merknad om trigpunkter: de rendres korrekt når data finnes, men OSM har nesten ingen `man_made=survey_point` i Norge (~1 pr 75 km²), så de dukker sjelden opp — det er en dekningssak i kildedata, ikke en feil i kartbyggeren.

---

## 2026-07-27 — v2.4.9: «Installer som app» i hovedmenyen

Lagt en «Installer som app»-knapp nederst i hovedmenyen, vist kun når appen ikke
alt kjører installert (standalone) og nettleseren støtter install — Chrome/Edge/
Samsung via `beforeinstallprompt`, eller iOS med manuell «Legg til på Hjem-skjerm»-
veiledning. Fra før lå install-knappen bare på forsiden og i del-kart/rute-flyten;
nå er den tilgjengelig fra hvor som helst i appen. Bruker samme `usePwaInstall`-
singleton som resten.

---

## 2026-07-27 — v2.4.8: Boot-loop-vern mot blank/fanget app

Appen gjenopptar sist brukte kart ved oppstart (`/` → `/kart/:id`). Havnet den
rutas kartvisning blank — f.eks. et ødelagt lagret kart eller et stale service-
worker-skall — sendte hver ny last brukeren rett tilbake i fella, uten synlig
vei ut. Lagt inn et boot-loop-vern: rett før gjenopptak settes et
«pending»-flagg for kartet, og MapView fjerner det så snart visningen har
montert. Kommer man tilbake til `/` med flagget fortsatt satt (forrige forsøk
fullførte aldri), hoppes gjenopptaket over, pekerne ryddes og man havner trygt
på forsiden — én reload er nok. I tillegg fanger en global feilhåndterer nå en
ukjent render-/oppstartsfeil på en kart-rute, rydder gjenopptaks-pekerne og
sender brukeren til forsiden. Ingen endring for normal bruk der kartet laster
som det skal.

---

## 2026-07-27 — v2.4.7: Riktig skriftfarge på fargede paneler i lyst tema

Fikset kontrast i lyst tema for paneler med farget bakgrunn. De grønne
toast/banner-panelene (Stifinner, Rundtur, Måling, nærhetsvarsel, «Følger
rute», markerings-chip) og «Bekreft»-knappen fikk feilaktig mørk tekst fordi
den globale `white → ink`-snuingen antok mørk bunn — men bakgrunnen er grønn i
begge tema. Innført en `.on-accent`-hjelpeklasse som pinner ink til hvit og
aksent-skyggene til pale på slike solide flater, så teksten forblir lys-på-
farge i begge tema (mørkt uendret). Info-panelene (blå tips-/Wikipedia-kort,
verne-/naturtype-kort) og den rosa GPS-boksen i Sporing hadde nesten-hvit
tekst på lys tone; de får nå mørk skrift i lyst tema — blå info-tekst blir
mørkeblå, den rosa boksen mørkegrå (likt de andre rosa boksene). Aksent-
skyggene 50/100/200 remappes nå til mørke toner i lyst tema for alle tonede
paneler.

---

## 2026-07-27 — v2.4.6: Snarvei-raden følger tema i lyst modus

Snarvei-raden over kartet (Stifinner, Runde, Måling, Sporing, Info) hadde
hardkodet hvit ikon- og tekstfarge i den scopede CSS-en, så på den hvite
pillen i lyst tema ble ikonene og etikettene usynlige (hvitt på hvitt). Byttet
til `var(--color-ink)` så raden følger temaet — mørk tekst i lyst, hvit i mørkt
(uendret).

---

## 2026-07-27 — v2.4.5: Lyst/mørkt/automatisk UI-tema

Ny «Utseende»-velger i hovedmenyen med tre valg — Lyst (sol), Mørkt (halvmåne)
og Automatisk (lyn, følger telefonens systemtema). Default er mørkt, som er
dagens utseende, så ingenting endres før man aktivt velger noe annet. Valget
lagres i localStorage og settes før første paint (ingen blink), og alle sider,
skuffer og paneler følger temaet via et nytt semantisk token-lag (`--color-app`,
`--color-surface`, `--color-ink` m.fl.). Lyst tema bruker en varm papirtone som
ekko av kartet. Kartets egne ISOM-farger er uavhengige og styres fortsatt i
«Tema»-skuffen, og Tegnforklaringen beholder sin egen tema-velger. «Om appen» er
flyttet nederst i menyen. App-ikonet, favicon og iOS-ikonet er uendret (mørk
bakgrunn, gule ringer); logo-motivet i forsidens topplinje tegnes med røde
konsentriske ringer i lyst tema. PWA-ens `theme-color` følger nå aktivt tema.

---

## 2026-07-27 — v2.4.4: Riktig zoom-fiks i kart-søket + GPS-navn i kartvelgeren

Rettet overflow-feilen i kart-søkefeltet på ordentlig ved 125/150 %
tekststørrelse. Forrige forsøk (width-kompensasjon) var feil — den krympet raden
til 66 % OG ikonene forsvant fortsatt ut. Rotårsaken var en klassisk flexbox-
felle: input-feltet manglet `min-width: 0`, så det holdt sin innholdsbaserte
min-bredde og skjøv kontroll-ikonene utenfor skjermen. Verifisert med Chromium på
begge tekststørrelser. I «Nytt turkart» fyller den grønne GPS-pinnen nå «Navn på
kart» automatisk med nærmeste stedsnavn (revers-geokoding, samme flyt som
forsiden). Finnes ingen navngitt plass, skjules hele «Sentrum av kart»-boksen —
kartet får uansett navn og dato fra byggeflyten.

---

## 2026-07-27 — v2.4.3: Søke-UI-finpuss og GPS-pin i kartvelgeren

Gruppe-overskriftene i kart-søket er nå fargekodede og fremhevet: «I dette
kartet» i grønt, «Andre steder i Norge» i blått (samme blå som bygg-radene),
begge som tydelige seksjons-etiketter i stedet for svak grå tekst. Rettet en
GUI-feil der kontroll-ikonene i søkefeltet ble skjøvet ut av skjermen ved 125/150
% tekststørrelse — `zoom` skalerte også bredden, så feltet får nå width-
kompensasjon og holder seg innenfor skjermen. I «Nytt turkart» er den separate
«Sentrer kartet på meg (GPS)»-knappen under søkefeltet fjernet; GPS-snarveien
ligger nå som en grønn pin ytterst i søkefeltet, likt forsiden.

---

## 2026-07-27 — v2.4.2: Tydeligere søketreff og stabil GPS

Kart-søket skiller nå gruppene tydelig: treff inne i det åpne kartet får
overskriften «I dette kartet:», symmetrisk med «Andre steder i Norge:» under.
Bygg-nytt-kart-radene har fått et «+»-ikon (ikke kartnål) og aksentfarget
«Bygg nytt kart her», så det leser som en handling i stedet for enda et sted å
hoppe til. «Hold skjerm våken» slipper ikke lenger locken automatisk etter to
minutter — når bryteren er på, holdes skjermen våken sammenhengende til du slår
av eller forlater kartet, slik at GPS-posisjonen ikke dør mens du orienterer
ute. Siden bryteren er en bevisst opt-in, viser Om-fanen nå en tydelig rød
batteri-advarsel mens den er på.

---

## 2026-07-27 — v2.4.1: Stifinner-snarveien plukker startpunkt før mål

Snarvei-inngangen til Stifinner sikter nå inn punktene i naturlig rekkefølge:
FØRST startpunktet (A), så målet (B) — motsatt av før, der målet ble valgt
først. Modus-maskinen er snudd tilsvarende (pickingStart → pickingDest →
showing), og modus-banneret viser et eget «Velg mål»-steg. Long-press-
inngangen «Naviger hit» er urørt — der er det trykkede punktet fortsatt målet,
siden «hit» nettopp betyr destinasjonen.

---

## 2026-07-27 — v2.4.0: Ryddet fargepalett, ekte høykontrast-mørk og sti-farger

Tema-menyen er delt i to: «Lys (ISOM)» og «Mørk» står som hovedtemaer, mens
Sepia, Indigo, Petrol, Mocha, Forest og Curves er samlet under «Monokrom».
Mørk er skrevet om fra bunnen til et reelt høykontrast-tema for svaksynte —
mørk nøytral bakgrunn, vegetasjonstetthet som stiger i valør i stedet for å
drukne, vann under hele landrampen og halo på alle navn, med WCAG AA–AAA på
alt navigasjonskritisk. Monokrom-familien er bygget etter én felles oppskrift
der hvert tema er én farge i en fast valørtrapp, brutt bare av røde
høydekurver som felles signatur og et kjølig vann som motvekt; Curves beholder
sine gule kurver, men har nå resten av kartet med seg i en hviskende valør i
stedet for å vise høydekurver alene. Fordi relieff visker ut nettopp det
ensfargede uttrykket, slås det av automatisk når et monokrom-tema velges — ett
trykk på relieff-knotten henter det tilbake, og valget lagres ikke, så din egen
relieff-innstilling er urørt så snart du bytter tema igjen.

Utviklerknappen «Lilla stier» er erstattet av noe du faktisk kan styre: i
panelet «Strek — dette kartet» har Stier-kortet fått to fargevelgere under
tykkelse-slideren, for den stiplede streken og for den lyse underlinja, med en
nullstill-knapp som gir temaets egne farger tilbake. Fargene lagres per kart,
følger med i eksport og utskrift, og kan settes fra MCP med `stiFarger`.
Samtidig følger eksport og utskrift nå temaet i det hele tatt — før falt SVG,
PNG, PDF og print alltid tilbake på de lyse ISOM-fargene. Tegnforklaringen er
koblet på det ekte tema-systemet og viser alle temaene i stedet for sin egen
Lys/Mørk-bryter mot en duplisert fargekilde, som nå er slettet. To gamle feil
er rettet på veien: høydetallene manglet halo helt, og dybdetallene fikk haloen
malt oppå sifrene.

---

## 2026-07-26 — v2.3.11: Eget invitt-banner for delt rundtur

Når noen åpner en delt rundtur i kart-pickeren, viste banneret samme tekst som
for et vanlig delt kart («Noen har delt et kart med deg!»). Nå fremhever
banneret at det er et turforslag som er delt («Noen har delt et turforslag med
deg!») og at kartet kommer med rundturen tegnet inn og klar til å følges.
Stedsdeling og vanlig kartdeling beholder sine egne tekster.

---

## 2026-07-26 — v2.3.10: Del rundtur

«Gå en runde herfra» kunne ikke deles slik man deler «Del kart og sted». Nå har
den grønne «Følger rundtur»-boksen en liten «Del rundtur»-knapp som lager en
delings-lenke via samme mekanikk som stedsdeling (native share-sheet på mobil,
kopier-til-utklippstavle på desktop). Lenken bærer kart-utsnittet pluss
rundturens origo og vendepunkt(er) som eksakte koordinater, så mottakeren får
opp samme kart og lander i samme modus — rundturen er tegnet inn og markert.
Ruten deles parametrisk (origo + vendepunkt + valgt rute-indeks) og re-planlegges
hos mottakeren, akkurat som kart-utsnittet regenereres, så URL-en holder seg liten.

---

## 2026-07-25 — v2.3.9: Rett slider-skala i «Nytt kart» til 16 km

Skala-etikettene under bredde-slideren i kart-pickeren (`/nytt`) viste fortsatt
det gamle taket (1 / 4,5 / 8 km) etter at maks ble hevet til 16 km i v2.3.8.
Nå viser de 1 / 8,5 / 16 km, i tråd med det slideren faktisk tillater.
«Innstillinger»-slideren var allerede riktig (den leser MAP_SIZE_MAX_KM).

---

## 2026-07-25 — v2.3.8: Større standardkart (8 km) og høyere maks (16 km)

Default kartstørrelse for nye kart er hevet fra 5 til 8 km, og maks bredde fra
8 til 16 km — appen er nå responsiv nok, også på eldre mobil (testet på Samsung
S22+), til å tåle større standardkart. Både «Innstillinger»-slideren (nye kart
fra søk/GPS) og «Flere valg»-pickeren (`/nytt`) går nå opp til 16 km, og pickeren
starter på 8 km. 8 km-standarden gir 20 m auto-ekvidistanse (tabellen ≥ 6 km →
20 m), som «Nullstill»-teksten nå viser dynamisk. 16 km-kart avvises aldri — de
faller tilbake til grovere DEM via celletaket i `createMapFlow`. Justeres ned
igjen hvis 16 km viser seg for tregt i praksis.

---

## 2026-07-24 — v2.3.7: Bedre plassering av kulturminne-toasten

Toasten «N arkeologiske kulturminner i dette utsnittet» lå for lavt (`bottom-20`)
og strakte seg helt ut til høyre kant (`right-3`), så den kolliderte med kompass-,
zoom- og fjell-kontrollene og klemte seg inntil målestokken. Nå bruker den samme
plassering som «ikke ferdig bygd»-boksen — `bottom-32 left-3 right-20` — løftet
over målestokken og med plass til kontroll-stabelen på høyre side.

---

## 2026-07-24 — v2.3.6: «Mine ruter»-flyten samlet i hjem-fanen

Stjernesetting, sortering, stjernefilter og dele-flyten for lagrede ruter
bodde i planleggerens «Mine ruter»-ark — som mistet inngangen sin da FAB-en
røk i v1.0.75 (arket ble utilgjengelig dødkode). Nå bor hele flyten ETT sted:
hjem-sidens Ruteplanlegger-fane. Radene har trykkbare stjerner (1–5, samme
stjerne igjen = fjern), verktøylinja har sortering (Dato/Lengde/Km grus/
% grus/Stjerner, persistert med samme localStorage-nøkkel som før) og eksakt
stjernefilter, og deling finnes både per rute og som «Del …»-velgemodus der
inntil 5 ruter pakkes i én lenke (?r=token — mottaker-parseren er uendret).
«Slett alle» er også på plass. Det gamle arket + tilhørende tilstand er
slettet fra planleggeren (som beholder lagring, aktiv-rutens Del/GPX og
?open=-dyplenken), og stjerne-visningsbuggen i hjem-lista (leste `stars`,
feltet heter `stjerner`) er borte på kjøpet.

---

## 2026-07-24 — v2.3.5: Bredere stedssøk — flere treff, alltid globale forslag

Stedssøket var i praksis kappet på 8 treff (SSR treffPerSide=8, Nominatim
limit=8, flette-tak 8) — nå hentes og vises inntil 20 fra hver kilde (fortsatt
flettet, deduplisert og rangert; MCP-verktøyet sok_sted kan be om inntil 20).
Viktigere: i kartvisningen ble globale treff (Kartverket SSR + OSM) bare vist
når kartets interne søk ga NULL treff — fantes søkeordet i kartet, så brukeren
aldri andre steder. Gaten er fjernet: «Andre steder i Norge»-seksjonen vises
nå alltid nederst i trefflista, under kart-treffene, med «Bygg nytt kart
her»-handling per treff. At søkeordet også finnes i kartet er uviktig — det
nye kartet får uansett navn etter treffet som velges.

---

## 2026-07-24 — v2.3.4: Kirke-symbol — rent kors, alltid rettvendt

Kirke-symbolet (ISOM 532) er endret fra den gamle hytte-stil rammen-med-kors til et rent, sort latinsk kors med hvit halo. Haloen (en litt bredere hvit «casing» bak korset) gir lesbarhet også oppå brun bygnings-fyll og veier, uten en boks rundt. Symbolet er nå også `data-upright` i kartet, så MapView mot-roterer det ved kart-rotasjon — korset står alltid rettvendt mot skjermens topp (samme mekanikk som topper, parkerings-P og fredet-markørene) i stedet for å vippe med kartet. Symbolene bakes inn i hvert lagrede kart-SVG ved bygging, så endringen gjelder kart som bygges fra nå av; eksisterende kart viser det gamle symbolet til de bygges på nytt.

---

## 2026-07-24 — v2.3.3: Orddeling-finpuss — snarveiene bryter ikke, myke bindestreker på lag-knapper

To finjusteringer av orddelingen fra v2.3.1. Snarvei-raden på kartet (Stifinner / Runde / Måling / Sporing / Info) er nå unntatt det globale `hyphens: auto` — etikettene er ett kort ord hver og skal aldri deles («Stifin-ner»); de holdes på én linje (`hyphens: manual` + `white-space: nowrap`). På de trange lag-knappene i Innstillinger sprakk de lengste ordene ut av knappen fordi et flex-ledd ikke krymper under sitt lengste ord — så automatisk orddeling aldri fikk et bruddpunkt. Vi har lagt inn en myk bindestrek (`&shy;`, U+00AD) i «Kultur­minner» og «Vannmåle­stasjoner», som gir et eksplisitt, usynlig bruddpunkt slik at ordene deler seg pent i stedet for å flyte over.

---

## 2026-07-24 — v2.3.2: Arkeologiske kulturminner — filtrert kilde, ærlig antall, toast ved mange

«Fredede kulturminner»-laget viste ingenting i tette utsnitt (Oslo: 16 421 → tomt kart). Årsaken var ikke en bevisst sperre: badge-tallet hentes med en pytteliten `hits`-spørring (virker alltid), mens selve laget dro ~1,9 MB features som timet ut på mobil og bakte inn en tom liste. I tillegg var «fredet» misvisende — datasettet domineres av SEFRAK-bygg med kommunal/plan-status, ikke arkeologiske funn. Nå filtrerer vi **server-side** (WFS FES-filter) til de arkeologiske kategoriene — arkeologiske funn (E-ARK), bergkunst (E-BER) og kulturminner under vann (E-MAR) — så både badge-tallet og laget blir ærlige og små (Oslo: 16 421 → 825). Laget er døpt om til **«Arkeologiske kulturminner»**. Når utsnittet fortsatt har flere enn vi henter (tak på 600), viser vi en toast rett etter lasting: «825 arkeologiske kulturminner i dette utsnittet — viser de første 600. Zoom inn …», som auto-skjules. Turrapporten bruker samme, ærlige overskrift. Henting har fått lengre timeout (20 s) siden geometri-payloaden er stor på tette utsnitt.

---

## 2026-07-24 — v2.3.1: UU — utvidet tekststørrelse-støtte, bindestrek og luftigere kart-rader

Videreført arbeidet med brukerens valgte tekststørrelse. **Innstillinger-skuffen** følger den nå fullt ut: de tre hurtigvalg-knappene (Tegnforklaring / Start GPS / Kompass) og fane-raden (Kartlag, Tema, …) skaleres nå med samme zoom som fane-innholdet allerede gjorde. **Kart-søket** (søkefelt, hjelpetekst og trefflista inne i et kart) følger nå også valgt tekststørrelse. Generelt har UI-et fått `hyphens: auto` (norsk orddeling via `html lang="no"`), så lange ord som «Vannmålestasjoner» og «Fredede kulturminner» deler seg pent med bindestrek på trange knapper i stedet for å flyte stygt over — kartets egne stedsnavn er holdt utenfor. Den gule «mange kart»-advarselen på forsiden har fått en klikkbar «slett alle kart»-lenke. Og på Mine kart-lista hopper «blyant»- og «søppel»-knappene ned på egen linje under kartnavnet når tekststørrelsen er større enn 100 %, så navnet får plass.

---

## 2026-07-24 — v2.3.0: Forenklet kartdetalj — 2,5 m ekvidistanse, fjernet Kartdetalj + canopy

Detalj-oppsettet er kraftig forenklet etter testing viste at ekstra-funksjonene ikke bar sin egen kompleksitet. **«Kartdetalj»-seksjonen er fjernet** (Rask/Standard-nivåene, hjelpekurve-bryteren og skog-nyanse-bryteren). **Hjelpekurver er erstattet av en ren ekvidistanse-knapp «2,5 m»** — for hjelpekurver *er* egentlig bare finere ekvidistanse — som tegnes som vanlige heltrukne røde høydekurver (ikke stiplet), tilgjengelig kun på kart ≤ 2 km bredde (der finere kurver er lesbare). Fine kart (≤ 5 m, inkl. 2,5 m) henter fortsatt automatisk et 2 m-rutenett med glatte kurver, og bygger nå raskt takket være topp-fiksen i v2.2.3. **Canopy/skog-nyanse (CHM/DOM) er fjernet helt** — fra interaktiv app, headless-bygg og Vardåsen-scriptet — siden den aldri ga synlig verdi. Auto-ekvidistanse (søk/GPS-kart) tar aldri 2,5 m uoppfordret; det er et bevisst manuelt valg. Standard-kartkvaliteten (glatte 2 m-kurver ved fin ekvidistanse) er uendret.

---

## 2026-07-24 — v2.2.3: Fikset treg bygging på fine kart (topp-deteksjon)

Fine kart (≤ 5 m ekvidistanse → 2 m DEM) tok minutter å bygge på mobil. Profilering avslørte at `detectSummits` alene sto for ~48 av ~52 sekunder på et 3 km-kart: topp-søket bruker et 250 m vindu, som på et 2 m-rutenett blir 125 celler i radius → ~1,5·10¹¹ operasjoner. Fiksen kjører topp-deteksjonen på et ~10 m-nedskalert DEM (topper trenger ikke 2 m-presisjon; verifisert at samme topper finnes, ±2 m høyde). `summits` faller fra ~48 000 ms til ~100 ms, og total byggetid for et 3 km/2 m-kart fra ~52 s til ~4 s. Kontur-kvaliteten er uendret (konturene bygges fortsatt fra fullt 2 m-rutenett). Dette er en ren ytelsesfiks; ingen UI-endring.

---

## 2026-07-24 — v2.2.2: Hjelpekurver virker ved alle ekvidistanser

«Hjelpekurver»-bryteren var en stille no-op på default-ekvidistansen (20 m): hjelpekurver bygges bare fra et fint DEM, og det fine DEM-et ble hentet KUN ved ≤ 5 m ekvidistanse — så et 20 m-kart med bryteren på fikk aldri hjelpekurver (uansett zoom). To fikser: (1) `createMapFlow` henter nå fint DEM når hjelpekurver er på, uansett ekvidistanse; (2) `mapBuilder`-porten er løsnet fra `demResM ≤ 3,5` til `≤ 5,5` så hjelpekurver bygges fra både 2 m- og 5 m-rutenett (men fortsatt ikke fra 10/20 m, som ville blitt trappetrinn). Hjelpekurve-intervallet er halve ekvidistansen (2,5 m ved 5 m-kart, 10 m ved 20 m-kart). Ny regresjonstest dekker default-fella (grov ekvidistanse + bryter på → hjelpekurver til stede). Tekstene i velger/innstillinger er oppdatert (ikke lenger «vises ved innzoom»).

---

## 2026-07-24 — v2.2.1: Hjelpekurver vises uten zoom-krav

Hjelpekurvene (v2.2.0) ble bygget riktig, men var gated bak innzoom (`.zoomed-in`, 1,3×), så et kart bygget med bryteren på så tomt ut ved vanlig zoom — forvirrende når man nettopp har skrudd dem på. Zoom-gatingen er fjernet: når «Hjelpekurver»-bryteren er på (og kartet er bygget på nytt), vises de på alle zoom-nivåer. De er fortsatt tynne/stiplede så de leser som en bratthets-/form-indikasjon uten å overdøve hovedkurvene.

---

## 2026-07-24 — v2.2.0: Hjelpekurver + ærlige detaljvalg

Kartdetalj er ryddet opp etter at «Maks» (1 m) viste seg å koste 40× filstørrelse og ~10 minutters bygging for et praktisk talt identisk kart — ved 5 m ekvidistanse gir finere DEM enn 2 m ingen synlige ekstra kurver. Nå er det to uavhengige valg under Innstillinger (og i kart-velgeren): en oppløsnings-akse (Rask 10 m / Standard 2 m ≈ UT.no) og to av/på-brytere. **Hjelpekurver** tegner stiplede 2,5 m-kurver (ISOM 103) mellom 5 m-hovedkurvene, bygget fra det samme 2 m-rutenettet Standard alt bruker — altså nesten gratis (bare flere linjer i SVG-en, ingen ekstra nedlasting) — og vises fra `.zoomed-in` så oversiktsbildet holdes rolig mens innzoom avdekker mer terrengform, à la UT.no. **Skog-nyanse** (CHM) er nå en egen bryter, tydelig merket som det eneste valget som dobler nedlastingen (henter DOM). Rå-1 m «Maks» er fjernet. I tillegg kappes det innebygde høyde-rutenettet som lagres i kartet til ~10 m (nok for høyde-ved-trykk og ruteprofil): det alene fjernet 4 MB-blåsingen og den lange byggetiden. Konturene selv bakes fortsatt med full oppløsning.

---

## 2026-07-23 — v2.1.0: Bruker-valgt kartdetalj (opptil 1 m) + skog-nyanse

Detaljgraden er nå et bruker-valg under Innstillinger (og i kart-velgeren), så man kan tilpasse etter mobil og datamengde. Fire nivåer: Rask (10 m, ~0,4 MB/kart), Standard (2 m — som før, default), Detaljert (2 m + skog-nyanse) og Maks (1 m + skog-nyanse, ~74 MB/kart). Oppløsnings-trappa er utvidet til å inkludere 1 m (`NHM_DTM` er nativt 1 m på samme geonorge-endepunkt vi alt bruker); et eget, romsligere celletak lar 3×3 km @ 1 m gå, mens større kart degraderes automatisk. «Skog-nyanse» henter i tillegg overflate-modellen (`NHM_DOM`, også nativt 1 m) og beregner kronehøyde (CHM = DOM − DTM) for å dele skog i differensierte ISOM-grønt (åpen/normal/tett) — samme motor som headless/CI alt bruker, nå tilgjengelig interaktivt. DOM-hentingen følger DTM-ens faktiske oppløsning og dobler dermed nedlastingen på nivåene der den er på. Valget brukes ved bygging, så det gjelder nye kart; lagrede kart beholder sin detalj til de bygges på nytt. Default er uendret fra v2.0.0.

---

## 2026-07-23 — v2.0.0: 1 m-detaljerte, glatte høydekurver

Høydekurvene bygges nå fra et mye finere høyde-rutenett. Kartverkets NHM_DTM-dekning er nativt 1 m, men vi har historisk under-bestilt WCS-rutenettet (10/20 m) og latt serveren nedskalere — det ga kantete, 10 m-fasetterte kurver. For fine-ekvidistanse-kart (≤ 5 m) henter interaktiv app nå et 2 m-rutenett (konservativt celletak-gated: 2 m for kart opp til ~3 km, 5 m for større, aldri finere enn 2 m for å holde mobil-nedlastingen nede; typisk 3×3 km ≈ 9 MB, flis-cachet). Hentingen er en oppgradering oppå den billige 10 m-proben med fallback til proben, så et kart aldri blir dårligere enn før hvis fin-hentingen feiler. Samme CORS-trygge geonorge-endepunkt som før — ingen ny datakilde. Et lett gaussisk lavpass legges på rutenettet før marching squares, så ekte 1 m-mikrorelieff (grøfter, steinblokker) ikke lager bølgete «spaghetti»-kurver: resultatet er kartografisk glatte kurver som samtidig er mer nøyaktige, og som faktisk får litt færre path-punkter enn dagens 10 m-kurver. Grove kart (≥ 10 m ekvidistanse) og headless/CI-bygg (5 m) er uendret.

---

## 2026-07-23 — v1.0.87: Fjernet Posisjonsnøyaktighet fra kulturminne-arket

Posisjonsnøyaktighet-raden er fjernet fra fakta-blokka. Verdien kom fra Askeladdens nominelle posisjonskvalitet (ofte ±200 m eller mer), som i kartsammenheng er misvisende grovt og ikke tilførte reell verdi. Datering, Type, Kategori, Vernestatus, Beliggenhet og «Lagt inn av» står igjen.

---

## 2026-07-23 — v1.0.86: Datering og type på fredede kulturminner

Fakta-blokka for fredede kulturminner viser nå **Datering** (f.eks. «Yngre steinalder», «Vikingtid», «1800–1899») og **Type** (f.eks. «Gravrøys», «Tuft», «Kokegrop»), i tillegg til full **Kategori**-dekning (alle seks E-koder). Manglet et enkeltminne eget navn, brukes nå typen som tittel i stedet for et generisk «Fredet kulturminne». Verdiene kommer fra Riksantikvarens offisielle SOSI-kodelister, bakt inn som statiske, verifiserte tabeller (datering, enkeltminneart, enkeltminnekategori) — så dekodingen fungerer offline uten ekstra nettverkskall. Ukjente koder faller trygt tilbake i stedet for å vise en gjettet etikett.

---

## 2026-07-23 — v1.0.85: Rikere fakta for fredede kulturminner (Askeladden)

Fredede kulturminner (Geonorge/Askeladden-WFS-en vi allerede henter) viser nå flere felt i fakta-blokken: **Kategori** (E-ARK → «Arkeologisk minne», E-BYG → «Bygning»), **Lagt inn av** (opphav, f.eks. «Byantikvaren i Oslo») og **Posisjonsnøyaktighet** (f.eks. «±500 m» — nyttig for å vite hvor presist punktet er plassert). Vernestatus vises som før. Kommune-koden («0301») skjules i «Beliggenhet» siden den er en tallkode og ikke lesbar; brukerminner viser fortsatt stedsnavn.

Bevisst utelatt: **Datering** og finkornet minnetype er SOSI-tallkoder (f.eks. datering «072») hvis offisielle kodelister ligger bak `register.geonorge.no`, som ikke er tilgjengelig fra byggemiljøet — og de lot seg ikke rekonstruere trygt fra dataene. Vi viser heller ingenting enn feil datering. Datering-feltet er allerede kodet inn i visningen, så det dukker opp automatisk når vi får en pålitelig kodeliste (kan hentes i nettleseren i en senere runde).

---

## 2026-07-23 — v1.0.84: Fakta-blokk øverst i kulturminne-arket

Kulturminne-arket viser nå en strukturert fakta-blokk øverst — før beskrivelse og bilder — med et to-kolonners oppsett à la kulturminnesok.no: Kategori, Vernestatus, Beliggenhet, Datering og «Lagt inn av». Blokken er datadrevet og viser kun felt som faktisk har verdi, siden de to kildene har ulike felt: brukerminner (api.ra.no) gir kategori, sted og hvem som la det inn, mens fredede minner (WFS) gir vernestatus. Datering leveres ikke av kildene ennå, men feltet er med så det dukker opp automatisk om det fylles senere. Den spredte kommune/«registrert av»-teksten lenger nede er fjernet siden den nå ligger i fakta-blokken.

---

## 2026-07-23 — v1.0.83: Tekststørrelse i Tegnforklaring og kulturminne, wrap på forhåndsvalg

Tegnforklaring-siden og kulturminne-POI-arket følger nå den globale tekststørrelse-innstillingen fra hovedmenyen (samme zoom-mekanikk som forsiden og info-panelet). Forhåndsvalg-knappene i lag-fanen bruker nå flex-wrap i stedet for en fast 4-kolonners grid: ved stor tekststørrelse ble fire på rad for trangt, så knappene bryter nå pent til flere linjer (typisk 2 × 2), mens de fortsatt ligger fire på rad ved normal størrelse.

---

## 2026-07-23 — v1.0.82: Grønne «Nytt kart»/«Ny rute» og plussknapper i hovedmenyen

«Nytt kart»- og «Ny rute»-knappene på forsiden er nå grønne (emerald), i tråd med de store lag-nytt-CTA-ene. I hovedmenyen (slide-in fra venstre) er det lagt til to små grønne, kvadratiske plussknapper på linjene for «Mine kart» og «Mine ruter» — en rask snarvei til å starte et nytt kart eller en ny rute uten å åpne lista først.

---

## 2026-07-23 — v1.0.81: Oppdagbarhets-tips for long-press i info-panelet

Long-press på kartet er lite oppdagbart. Nå vises et blått tips øverst i info-panelet når det åpnes via Info-knappen i snarveiene: det forklarer at man kan trykke-og-holde et par sekunder i kartet for å åpne panelet, og at det samme fungerer på de tre knottene nede til høyre for å finjustere kantlinjer, relieff og zoom. Tipset kan lukkes med en X og huskes globalt i localStorage, så det ikke dukker opp igjen. Det vises bevisst ikke ved faktisk long-press — da kan brukeren allerede grepet.

---

## 2026-07-23 — v1.0.80: Lukkeknapp på GPS-feil og tydeligere posisjons-readout

Den oransje «GPS er blokkert for Lende»-varselboksen manglet en måte å lukkes på — nå har den en X-knapp ved siden av teksten, i tråd med de andre varselboksene, og «Prøv igjen» ligger under. Varselet dukker opp igjen hvis en ny GPS-feil oppstår. I Sporing-fanen fikk koordinat-feltet en tydelig etikett («Din GPS-posisjon»), og den kryptiske teksten «Venter på fix …» er byttet til «Venter på GPS-signal …» — og når GPS er blokkert vises «Ingen GPS-posisjon» i stedet for en villedende venter-melding.

---

## 2026-07-23 — v1.0.79: Global tekststørrelse i hovedmenyen

Tekststørrelse-knappen (AA) satt gjemt i headerne på Innstillinger-skuffen og
info-arket, og virket bare der. Den er nå én global innstilling i hovedmenyen
(«Tekststørrelse», sykler 100 % → 125 % → 150 %, persistert på tvers av økter
via ny delt `useUiTextScale`; gammel per-kart-verdi migreres). Skalaen
påvirker nå det meste av lese-UI-et: hjem-fanene (kart-/rutelistene), selve
hovedmenyen (så effekten vises umiddelbart), Om-siden, Innstillinger-skuffen
og info-arket som før, og ruteplanleggerens planlegg-/resultatskuff. Knapper,
flytende chrome og stedsnavn i selve kartet er bevisst uberørt inntil videre.

---

## 2026-07-23 — v1.0.78: «Sporing» tilbake i snarvei-raden

Etter at kompass-FAB-en forsvant (v1.0.77) har snarvei-raden plassen for seg
selv — «Sporing»-snarveien (fjernet i v1.0.75 pga. plassmangel) er tilbake,
plassert nest lengst til høyre (før «Info»). Samme oppførsel som før: ett
trykk starter GPS + sporingsopptak, nytt trykk stopper opptaket (GPS forblir
på). Ikonet er play-trekanten, som blir blått stopp-ikon mens opptak pågår.

---

## 2026-07-23 — v1.0.77: Kompass-FAB slått sammen med Sentrer-knappen

Kompass-FAB-en øverst til høyre var funksjonelt ~50 % overlappende med
«Sentrer»-knappen nederst (som allerede nullstiller både zoom og rotasjon) —
og kolliderte visuelt med snarvei-raden på smale skjermer. Den er fjernet, og
kompassnåla bor nå som ikon PÅ Sentrer-knappen: nåla roterer med kompass-
heading/kartrotasjon som før, og knappen er flyttet øverst av de tre FAB-ene
nede til høyre (over strek- og relieff-knottene). Tap = sentrer + nord opp
(+ GPS-refresh); lang-trykk = zoom-panelet som før. Sentrer-handlingen slår
også av kompass-følge først (samme semantikk som den gamle kompass-FAB-en).
Desktop-sliderne for rotasjon/tekststørrelse ligger igjen der rosen satt.

---

## 2026-07-23 — v1.0.76: Hjem-fanene ryddet — lista eier siden

Oppfølging av fane-hjemmen (v1.0.75): layouten var rotete med søkefelt,
hjelpetekst, install-knapp og stor grønn CTA stablet FØR listene. Nå eier
listene fanene: «Mine kart» og «Mine ruter» ligger øverst, og lag-nytt-flyten
er foldet bak et lite «+ Nytt kart»/«+ Ny rute» oppe til høyre (plussen
roterer til × når blokka er utfoldet). Unntak: når lista er tom vises
lag-nytt/CTA-en direkte, så førstegangsbrukeren sparer et klikk — kart-fanen
viser søk/GPS-flyten, rute-fanen den grønne «Åpne ruteplanleggeren»-knappen i
tom-tilstanden. «Installer som app»-knappen er flyttet nederst på siden så den
ikke konkurrerer med innholdet. I turkartet skjules snarvei-raden også når den
rosa highlight-pillen (søketreff/nærmeste-POI) vises — samme overlay-slot.

---

## 2026-07-23 — v1.0.75: Hjem med faner, ryddet infodrawer og meny-finpuss

UX-oppfølging av hovedmenyen (v1.0.74) basert på bruk på mobil. Hjem-siden er
nå fellesside for begge modusene med to faner — «Turkart (N)» og
«Ruteplanlegger (N)» — der rute-fanen lister lagrede ruter (åpne/slett) og
turkart-fanen har alt fra før; hovedmenyens to øverste valg «Mine kart» og
«Mine ruter» åpner riktig fane, med modus-vekslingen som valg #3. Lagrede-
ruter-FAB-en i planleggeren (kolliderte med zoom-knappene) er fjernet.
Infodraweren er ryddet: «Åpne ruteplanlegger»-knappen, «Kopier koordinater» og
«Del koordinater» er fjernet (kopiering finnes ved koordinatene; deling dekkes
av Del kart-knappene), farge-bakgrunnene på «Del kart og sted»/«Naviger hit»/
«Gå en runde herfra» er nøytralisert, «Nærhetsvarsel» ligger nå rett etter
«Start måling her», og minikartet vises kun når draweren er maksimert (unngår
dobbelt crosshair-utsnitt). De fire eksterne karttjeneste-lenkene (Google
Maps, Street View, UT.no, Vegkart) er flyttet til et eget panel i hovedmenyen
som kun vises inne i et kart (ny delt `useMapContext`). Snarvei-raden i
turkartet skjules mens kartet bygges/utvides (kolliderte med bygge-chipen) og
«Sporing»-snarveien er fjernet (plassmangel mot kompasset). Hovedmenyen glir
nå inn under meny-knappen — hamburgeren→X-en selv er lukkekontrollen, uten
egen X i panelet.

---

## 2026-07-22 — v1.0.74: Global hovedmeny + flytende kart-chrome

Appen manglet en felles meny — hver visning hadde sin egen mørkegrå header-bar
med «Så i lende: …»-tittel og sprikende knapper. Nå finnes én global slide-in-
meny (hamburger→X-animasjon) på forsiden, i turkartet og i ruteplanleggeren, med
veksling turkart↔ruteplanlegger, Hjem/Mine kart, Tegnforklaring og Om appen
(versjon). De grå header-barene og titlene er fjernet; kontrollene flyter nå oppå
kartet. Info-ikonet er flyttet inn i menyen. I turkartet er innstillinger-
hamburgeren erstattet av et tannhjul-ikon (skiller den fra meny-hamburgeren), og
det er lagt til en snarvei-rad med de mest brukte funksjonene: Stifinner, Gå en
runde, Måling, Sporing og Info om stedet. Stifinner/rundtur fra snarveien lar deg
velge både mål og startpunkt med kikkertsiktet (nye `pickingDest`/`pickingOrigin`-
steg i `useStifinner`), mens long-press-inngangen består. Nye delte komponenter:
`useAppMenu`, `AppMenu` (montert i `App.vue`) og `AppMenuButton`.

---

## 2026-07-22 — v1.0.73: Kartverket SSR i stedssøket

Stedssøket gikk før utelukkende mot OpenStreetMap Nominatim, som har mangelfull
og inkonsekvent dekning av norske stedsnavn — «Bøseter» fantes f.eks. ikke, kun
«Bøsetra». Vi legger til Kartverkets SSR (Sentralt stedsnavnregister, via
Geonorge) som autoritativ kilde for norske stedsnavn (fjell, setre, gårder,
grender, vann) med fuzzy-søk, og fletter det sammen med Nominatim (som fortsatt
dekker adresser og POI-er). `src/lib/geocode.js` får `geocodeKartverket` +
`normalizeKartverket` og en `searchPlaces`-orkestrator som kjører begge kilder
parallelt med `Promise.allSettled` (blokkeres/feiler den ene — f.eks. SSR ved
CORS i nettleser — brukes den andre alene), dedupliserer på navn + koordinat
(SSR foretrekkes for korrekt norsk skrivemåte) og rangerer etter match-kvalitet,
kilde og importance. UI-composablen `useNominatim` og MCP-verktøyene `sok_sted`
og `bygg_kart` bruker nå `searchPlaces`. SSR-treff er punkt uten bounding box, som
`extentInfo()` allerede tåler (`anbefaltHalfKm` blir null → 2 km-default).

---

## 2026-07-22 — v1.0.72: Topp-ankrede kart-overlays klarer iOS-statuslinja

Følgefiks etter v1.0.69 (toppbaren fikk sikker-sone-margin på iOS). De topp-
ankrede overlayene på kartflaten — Stifinner/Rundtur-boksen, måle-readouten,
highlight-/feature-pillene, «tegner inn detaljer»-chippen, nærhetsvarselet,
kompassrosen, søke-panelet og bygge-toasten — lå på faste `top-16`/`top-20`-
offset som var stilt inn mot den GAMLE (kortere) toppbaren. Etter at baren ble
skjøvet ned med `env(safe-area-inset-top)` havnet de bak knapperaden på iPhone
(den grønne Stifinner-boksen fikk øverste linje gjemt under tilbake-/meny-
knappene). Vi introduserer én CSS-variabel `--safe-top` (= statuslinje-høyden)
og avledede `--ovl-*`-offset i `style.css`, og lar alle overlayene bruke
`top-[var(--ovl-*)]` i stedet for de bakte tallene. Calc-en bor i CSS-fila
(Tailwind-klasse-tokens kan ikke ha mellomrom, som calc krever rundt «+»). I
vanlig nettleser er `--safe-top` 0, så plasseringen er uendret der.

---


Rotårsaken bak «Stifinner finner ingen stier» på iPhone: long-press-punktet
(mål i Stifinner, via-punkt, måle-/annoterings-tapp) ble regnet ut med
`svg.getScreenCTM()`, som på iOS/Safari ikke tar med CSS-transformen (pan/zoom/
rotasjon) på kartets forelder-wrapper. Når kartet var panorert havnet punktet
kilometer på avveie — diagnosen fra v1.0.70 viste en frisk graf (824 features,
~3000 noder) men mål snappet 11,5 km unna og luftlinje A→B på 16,4 km. Start-
punktet var upåvirket fordi det bruker skjermsenteret via `visibleCenterSvg`,
som allerede regnet ren aritmetikk. Vi erstatter getScreenCTM-veiene med den
samme browser-uavhengige matte-inversen: nye eksporterte kjerner
`screenToViewBox`/`viewBoxToScreen` i useMapExtend, eksponert som
`clientToSvg`/`svgToClient` og brukt av long-press, kart-tapp og pin-plassering.
Enhetstester dekker round-trip (pan+zoom+rotasjon+letterbox) og at pan faktisk
tas med. Gjaldt også måle- og annoteringstapp på iOS.

---


Feilsøkingshjelp for en rapport der Stifinner/«Gå en runde» ikke fant ruter på
iPhone (Safari) selv om stiene vises på kartet, mens samme punkter fungerte på
Android. Ruteberegningen er ren klientside-graf-logikk lest fra kart-SVG-en —
GPS er ikke involvert — så feilen måtte lokaliseres på selve enheten (uten
devtools på mobil). Stifinner eksponerer nå en `diag`-streng som vises under
feilmeldingen i modus-chipen: antall `data-iso`-grupper, hvor mange som er
routbare (501–509), antall parsede features, og graf-noder/kanter — pluss
nærmeste snap-avstand når et punkt ligger for langt fra nettet. Da ser man med
det samme om det er et kode-mismatch (grupper>0, routbare 0), en path-parse-feil
(routbare>0, features 0) eller et koordinat-avvik (features>0 men snap-avstanden
er urimelig stor). Ingen endring i selve rute-logikken.

---


Toppbaren i kartvisningen (tilbake-/spor-knapp, tittel-badge og meny-/søk-knappene
til høyre) lå limt til `top-0` og havnet under iOS-statuslinja i frittstående
app-modus — klokka og batteriindikatoren overlappet knappene («i clinch med
OS-et»). Med `apple-mobile-web-app-status-bar-style: black-translucent` tegnes
innholdet bak statuslinja, så toppbaren trenger sikker-sone-margen selv. Vi
bytter det statiske toppmarget mot `max(env(safe-area-inset-top, 0px), 0.75rem)`,
samme mønster som bunn-UI-et allerede bruker for `safe-area-inset-bottom`, så
baren skyves ned under notch/statuslinje på iPhone og beholder 0.75rem i vanlig
nettleser.

---


Nytt beslutningsnotat `docs/AI_ARKITEKTUR.md` fryser retningen for KI i Lende
(serverless Cloudflare-proxy etter NVE-proxy-malen, «Spør KI om dette
stedet»-knapp, gjenbruk av eksisterende MCP-verktøy, og bevisst *ingen*
hosting-migrering) slik at tråden kan tas opp senere uten å re-derivere alt.
Samtidig er den evige `package-lock.json`-diff-en løst: lockfile-ens
`"version"` lå på 1.0.63 mens `package.json` for lengst var bumpet, så
`npm install` re-synket den ved hver sesjons-oppstart. Lockfile-en er nå i
sync, og `package-lock.json` er lagt inn som fjerde fil i bump-ritualet i
CLAUDE.md så det ikke driver ut av sync igjen.

---

Søke-overlayet i kartet (`MapSearchOverlay`) har fått en mikrofon-knapp for
diktering, slik forsidesøket og kartvelgeren allerede har. Den gjenbruker
`useSpeechInput`-komposabelen — gjenkjenning skjer i nettleseren (nb-NO), ingen
lyd lastes opp — og mater transkriptet inn i søkefeltet via `update:query`, som
om det ble skrevet. Knappen skjules automatisk der nettleseren mangler
SpeechRecognition (samme graceful mønster som geolokasjon), og lyser rødt med
puls mens den lytter.

---


Kart med detalj-inset og turrapporter nester et kart-`<svg>` med egen viewBox
inne i det ytre SVG-et. Nettleseren viser dette riktig på skjerm, men Chromiums
print-sti («Lagre som PDF» og `window.print()`) håndterer ikke nestede
SVG-viewporter — kartet flommet utover eller skaleres feil. Ny `flattenNestedSvg`
erstatter hvert nestede element med en klippet `<g transform>` som reproduserer
viewBox- og preserveAspectRatio-avbildningen selv, slik at ingen nestet viewport
står igjen. `printDocument` bruker den nå, så vektor-PDF via nettleseren blir
korrekt. Resultatet er visuelt identisk for skjerm/canvas og forblir ren vektor.

---

## 2026-07-22 — v1.0.65: Rettet Om-teksten for vannmålestasjon-ikonet

Beskrivelsen på Om-siden sa fortsatt at NVEs hydrologiske stasjoner dukker opp
som «blå vanndråper», men ikonet ble byttet til en rund blå medaljong med to
hvite bølger. Teksten er nå oppdatert til å matche det ikonet brukeren faktisk
ser i kartet.

---

## 2026-07-22 — v1.0.64: MCP tetter hull mot appen + tale-til-tekst i søk

MCP-serveren har fått tre nye evner som lukker gapet mot appens nyutvikling.
Nytt verktøy `vannmalestasjoner` henter NVE-målestasjoner (siste vannføring,
vannstand og vanntemperatur, pluss nedbørfelt/moh/kommune/eier og Sildre-lenke)
for kartutsnittet, et senterpunkt med radius eller en eksplisitt bbox — via
Cloudflare-proxyen, uten nøkkel siden Node ignorerer CORS. Samme hydrologi er
lagt til som en fjerde funn-seksjon i `berik_rute` og `turrapport_svg`. Nytt
verktøy `planlegg_rundtur` planlegger ekte sløyfer (utturen straffes så hjemveien
blir en annen sti) via den ferdig testede `planLoop`, og `planlegg_rute` tar nå
valgfrie via-punkter for paritet med de andre rute-verktøyene. I appen kan de tre
stedssøk-feltene (forsiden, Nytt turkart, ruteplanleggerens Fra/Til) dikteres med
tale-til-tekst via et nytt `useSpeechInput`-composable (Web Speech API, nb-NO);
mikrofon-knappen vises kun der nettleseren støtter det (feature-detect), så iOS
faller pent tilbake til tastatur. Ny utredning `docs/MCP_REMOTE_CHAT.md` veier
remote-MCP mot et chat-view uten å bygge noe ennå.

---

## 2026-07-21 — v1.0.63: Default kartstørrelse hevet fra 4 til 5 km

Målet for hele mobil-ytelse-sporet: standard-kartet (søk/GPS-flyten på
forsiden, «Bygg om» og «Nullstill») er nå et 5 km-kvadrat i stedet for 4 km —
56 % mer areal. 5 km er bevisst valgt som største bredde som beholder 10 m
auto-ekvidistanse (tabellen gir 20 m fra 6 km), så terrenget er like detaljert
som før. Grunnlaget ble lagt i v1.0.59 (gest-arbeid ut av frames), v1.0.61
(content-visibility dropper av-skjerm-geometri) og v1.0.62 (åpnings-/jank-
måling i perf-loggen — sammenlign gjerne «åpne»-linjene før/etter). «Flere
valg»-pickeren starter også på 5 km, og Nullstill-knappen viser nå bredden fra
konstanten så teksten aldri kan drifte igjen. Kyst-DEM-taket er verifisert:
5 km kvadrat = 1M celler, verste portrett (5 × 11 km) = 2,2M — begge under
2,6M-taket, så 5 m-oppgraderingen virker fortsatt på alle formater. En lagret
størrelse-preferanse påvirkes ikke (den overstyrer defaulten som før).

---

## 2026-07-21 — v1.0.62: Perf-loggen måler nå åpning og gest-jank, ikke bare bygging

Tredje steg i mobil-ytelse-sporet: måling. Perf-loggen (Utvikler-fanen →
Byggetider) har til nå kun vist byggetider fra createMapFlow — nå logges også
selve ÅPNINGEN av et kart: én linje per last med tid til første malte frame,
brutt ned i hent (IndexedDB/nett), parse (DOMParser over hele SVG-strengen),
DOM-innsetting, apply-passene og de utsatte indeks-passene (søk/navn-LOD/
culling), pluss node-tall og SVG-størrelse. I tillegg måles gester: en lett
rAF-teller under pinch/pan/rotasjon logger snitt-fps og verste enkelt-frame —
men KUN når gesten faktisk hakket (< 45 fps over ≥ 0,4 s), så jevne gester
ikke fyller ring-bufferen. Dette er datagrunnlaget for å vurdere hvor mye
større default-kart mobilen tåler: bygg/åpne kart på 4/6/8 km og sammenlign
linjene. Også rettet: utdatert status-kommentar i demTileCache.js (cachen er
PÅ, headeren sa fortsatt AV).

---

## 2026-07-21 — v1.0.61: content-visibility — nettleseren dropper av-skjerm-geometri selv

Andre steg i mobil-ytelse-sporet, og forberedelse til å kunne heve default
kartstørrelse. De merge-de bucket-pathene (skog, myr, konturer, veier osv. —
tyngden av kart-geometrien) får `content-visibility: auto`, så nettleseren
hopper over layout og maling av det som ligger utenfor utsnittet — helt selv,
kontinuerlig og fra første paint, uten JS. Dette utfyller den eksisterende
viewport-cullingen: cullingen gir det harde `display:none`-kuttet ved gest-slutt,
mens content-visibility tar det løpende arbeidet imellom og gjør større kart
lettere å rendre og panne. Verifisert empirisk i Chromium at egenskapen faktisk
engasjerer på SVG-paths, skjuler når pan/zoom-transformen skyver geometrien ut av
utsnittet, og at synlige paths rendres piksel-identisk (den impliserte
`contain: paint` klipper ingenting). Regelen treffer kun ren, unavngitt
bucket-geometri: navngitte (søkbare) vann-paths og tekst-labels er utelatt fordi
søkeindeksen måler dem med `getBBox` (en skippet node ville gitt (0,0)). Den bor
i app-CSS-en, ikke i SVG-ens egen `<style>`, så SVG-/PDF-eksport fortsatt rendrer
HELE kartet. Ukjent i eldre Safari (< 18) → egenskapen ignoreres, trygt no-op.

---

## 2026-07-21 — v1.0.60: Opprydding etter vann-jakten — probefiler fjernet

«Vannet forsvinner»-saken er bekreftet løst på enhet (v1.0.51), så de
midlertidige feilsøkingsfilene ryddes: NVE-helseproben (`scripts/probe-nve.mjs`)
og E2E-proben mot deployet app (`scripts/probe-e2e.mjs`) — begge med sine
GitHub-workflows — er fjernet fra repoet. Ingen endringer i appens oppførsel;
culling-bryteren i Utvikler-fanen (v1.0.50) beholdes som permanent
feilsøkingsverktøy. (Denne oppryddingen lå i en gammel PR fra før v1.0.53–59
landet; gjenskapt oppå fersk master med korrekt versjons-bump.)

---

## 2026-07-21 — v1.0.59: Snappere pinch/rotasjon — tungt arbeid ut av gest-frames

Første steg i mobil-ytelse-sporet før default kartstørrelse eventuelt heves.
Tre watchere i MapView kjørte tungt arbeid på HVER pinch-/rotasjons-frame i
stedet for ved gest-slutt. Verst: `watch(scale)` bygde GPS-prikk, alle spor og
alle annoteringer helt om (`layer.replaceChildren()`) per frame — merkbar jank
under zoom med aktivt spor-opptak. Nå hoppes de tunge om-byggingene over mens en
gest pågår (symbolene følger kart-transformen som streker/relieff allerede gjør)
og snapper til riktig skjerm-størrelse straks gesten slipper. `applyUprightLabels`
(itererer 1000+ tekst-noder for å holde dem loddrett) gates likt: labels vippes
med kartet under rotasjon og snapper opp ved gest-slutt. Til slutt fikk
`applyZoomTierClasses` en tidlig-retur så den slipper `querySelector` + klasse-
toggle på frames der zoom-trinnet ikke faktisk krysser terskelen. Ingen ny
arkitektur, ingen endring i hva som vises når gesten er over — kun mindre arbeid
underveis. Regresjonsvakt beholdt: navn-LOD toggler fortsatt aldri geometri
(v1.0.51), og GPS-prikk/ring/kjegle + spor holder konstant skjerm-størrelse i ro.

---

## 2026-07-21 — v1.0.58: Vannmålestasjoner default på

Kartlaget «Vannmålestasjoner» er nå på som standard (fjernet fra
`DEFAULT_OFF_LAYERS`). Det er også tatt inn i «Tur»-presetet — ellers ville
«Tur»-knappen slått laget av igjen, i strid med at det nå er et standard-lag.
Laget vises dermed rett fra start på nye kart.

---

## 2026-07-21 — v1.0.57: Fjernet ikonet i målestasjon-skuffen

Det lille stasjons-ikonet ved siden av navnet i detalj-skuffen er fjernet —
overskriften «Målestasjon · NVE» sier allerede hva det er, så merket var
overflødig. Kartmarkøren (ikonet på selve kartet) er uendret.

---

## 2026-07-21 — v1.0.56: Vannstand er lokal peilehøyde, ikke moh

Vannstand-raden i målestasjon-skuffen var merket «moh», men HydAPI-verdien
(parameter 1000) er vannstand relativt til stasjonens lokale nullpunkt — ikke
meter over havet. En verdi som −0,02 er altså peilehøyden over/under nullpunktet,
og Sildre må legge til en stasjonsspesifikk offset for å få NN2000-høyde. Enheten
er rettet til «m» med en liten merknad «rel. lokalt nullpunkt». Stasjonens egen
høyde i «Om stasjonen» er fortsatt moh (det er korrekt der).

---

## 2026-07-21 — v1.0.55: Nytt målestasjon-ikon + nedbørfelt-info

Vannmålestasjonene fikk et nytt kartikon: en rund blå medaljong med to hvite
bølger, i stedet for vanndråpen. Den gamle dråpen ble tegnet med en for trang
`viewBox` slik at nedre spiss ble klippet bort på enkelte skjermer; den runde
formen er symmetrisk og klippes aldri, og leses like godt uansett rotasjon.
Detalj-skuffen viser nå også en «Om stasjonen»-seksjon med nedbørfeltets areal,
elvelengde, høyde, kommune, stasjonstype og eier. Dataene ligger allerede i
stasjonsobjektet fra NVE, så seksjonen krever ingen ekstra API-kall, og hvert
felt vises kun når NVE faktisk har verdien.

---

## 2026-07-21 — v1.0.54: NVE-proxyens produksjons-URL bakt inn

Standard-URL-en i `nveHydApi.js` pekte på en placeholder (`<SUBDOMENE>`) i påvente
av at Cloudflare Worker-en ble deployet. Worker-en er nå oppe, og den faktiske
produksjons-URL-en (`lende-nve-proxy.jepedersen73.workers.dev`) er bakt inn som
standard. Kartlaget «Vannmålestasjoner» og sanntids vannstand/temperatur ved
long-press virker dermed for alle brukere uten ekstra oppsett — så lenge secret-en
`NVE_HYDAPI_KEY` er satt i Worker-en. Fortsatt overstyrbar med `VITE_NVE_HYDAPI_URL`.

---

## 2026-07-21 — v1.0.53: Cloudflare-proxy vekker NVE-målestasjonene fra dvale

Kartlaget «Vannmålestasjoner» og sanntids vannstand/temperatur ved long-press har
ligget i dvale fordi NVE HydAPI krever en API-nøkkel som ikke kan bakes inn i den
offentlige, statiske bundelen på GitHub Pages. Nå finnes en frittstående Cloudflare
Worker (`cloudflare/nve-proxy/`) som speiler de to HydAPI-endepunktene appen bruker,
injiserer nøkkelen server-side (som en kryptert Cloudflare-secret `NVE_HYDAPI_KEY`)
og legger på CORS. Klienten (`nveHydApi.js`) peker som standard mot proxyen —
overstyrbar med `VITE_NVE_HYDAPI_URL` — og sender ingen nøkkel selv; dvale-portene i
komposablene er fjernet. Nøkkelen forlater dermed aldri Cloudflare. Worker-en er
bevisst ingen åpen proxy (kun `GET` mot `/Stations` og `/Observations`, CORS låst til
Lende-originene). Se `cloudflare/nve-proxy/README.md` for oppsett fra
Cloudflare-dashbordet (mobilvennlig, ingen kommandolinje).

---

## 2026-07-21 — v1.0.52: «Bruk rute» — følg valgt rundtur med fritt kart

Stifinner/rundtur får en «Bruk rute»-knapp i den grønne boksen. Den tar valgt
rute inn i en ny følge-modus: boksen minimeres til en liten pill, kun den
valgte ruta blir stående på kartet (samme farge som forslaget, litt kraftigere,
under GPS-prikken), og kartet slippes helt fri igjen — long-press, POI-tapp og
måling virker som normalt mens du går ruta. Pillen kan utvides til et panel med
distanse, estimert tid og høydemeter, og med GPS aktiv (startes automatisk ved
«Bruk rute») vises fremdrift langs ruta: «Gått X av Y · Z igjen», eller
«Utenfor ruta (NN m unna)» om du har forvillet deg bort. «Til forslag» går
tilbake til rutelisten; X avslutter. Rundtur-tvetydigheten der start == mål
løses med et monotont fremdrifts-anker (ny ren util `routeProgress.js`, testet)
så turen starter på 0 m og ikke «full runde». Kjente begrensninger: bytte/
utvidelse av kart avslutter ruta, og den overlever ikke en sideoppfriskning.

---

## 2026-07-21 — v1.0.51: LØST — «vannet forsvinner»: navn-LOD skjulte NVE-innsjøpolygonene

Gåten er løst, og vannet var aldri borte fra kartet. NVE-innsjøer bærer navnet
i `navn`-feltet (ArcGIS), ikke `name` — så `lakeLabels` ga dem aldri en egen
vann-navn-tekst. Søkeindeksen registrerte da SELVE POLYGONET som navnebærer,
og navn-LOD-en (declutter-budsjettet) satte `display:none` på hele innsjøen
når navnet tapte plasskampen: synlig ved 200 m-zoom (raust budsjett), borte i
oversikt (budsjett 60), flimrende ved panorering. Utvidelses-fliser viste
vannet fordi spøkelses-fliser stripper `data-name` og står utenfor indeksen —
nøkkelobservasjonen som løste saken. To fikser: (1) navn-LOD toggler ALDRI
geometri-paths, kun tekst-/gruppe-etiketter; (2) `lakeLabels` leser nå
`navn`-fallback, så NVE-innsjøer får ekte navnetekster som OSM-innsjøer.
E2E-bekreftet at Setten/Nesøytjernet lå i SVG-en med `display:none` fra
`name-lod-off`. Viewport-culling og NVE-hentingen var uskyldige hele veien.

---

## 2026-07-21 — v1.0.50: Slett-alle + hard refresh fikset, culling-bryter og eldre-ark-varsel

Tre ting i vann-jakten. (1) «Slett alle kart» + hard refresh ga «Kart ikke
funnet i lagring»: app-start gjenopptok sist viste kart via `lende-last-map`,
men slett-alle ryddet aldri nøkkelen. Nå ryddes gjenopptaks-nøklene ved
slett-alle, og lander appen likevel på et slettet kart, går den stille til
forsiden i stedet for feilsiden. (2) Utvikler-fanen har fått en
viewport-culling-bryter (av/på uten reload): forsvinner vann på telefonen,
slå culling AV — kommer vannet tilbake, er culling synderen; hvis ikke, er
det arkets data. Bygge-siden og cull-matematikken er verifisert konsistente
lokalt og i CI-E2E, så bryteren avgjør saken på telefonen. (3) Sømløs
auto-promotering til et ark bygd med en ELDRE app-versjon sier nå fra med en
toast — før så byttet ut som at innsjøer plutselig «forsvant». Midlertidige
E2E-probefiler er fjernet fra branchen.

---

## 2026-07-20 — v1.0.49: Meta-hviteliste fikset — versjonsstempel og NVE-status var usynlige

`useMapLoadPipeline` kopierer kart-metaen fra SVG-ens `data-meta` inn i appen
via en eksplisitt hviteliste — og feltene fra v1.0.45/47 (`appVersion`,
`nveInnsjoStatus`) manglet i den. Konsekvens: Utvikler-fanen viste «bygd med
eldre versjon» og «ingen status» på ALLE kart, også splitter ferske — hele
kveldens feilsøking gikk i blinde. Nå følger feltene med, og radene er endelig
til å stole på. E2E-verifisert i ekte Chromium mot deployet app: ferskbygd
Setten-kart har 29 innsjø-pather i både lagret SVG og DOM, synlige med ISOM
301-blått (skjermbilde-artefakt i CI). Nye meta-felter MÅ legges til i
hvitelisten — det står nå en advarsel i koden.

---

## 2026-07-20 — v1.0.48: Auto-flis-cachen versjons-gates (gamle fliser i «nye» kart)

Siste brikke i «innsjøer borte»-saken: selv HELT NYE kart viste gamle data.
Årsak: auto-flis-mosaikk-cachen i IndexedDB overlever app-oppdateringer —
`centerOverExistingTile` undertrykker nybygging der en spøkelses-flis alt
finnes («Allerede bygd — flytter dit»), og promotering gjør gamle fliser til
aktivt ark. Fliser bygd med ødelagt kode tidligere på kvelden ble dermed
servert på nytt i ferske kart. Nå stemples hver lagret flis med app-versjonen
(`appVersion` i lagringsposten), og auto-fliser bygd med en ANNEN versjon
usynliggjøres (gjenbrukes aldri, blokkerer aldri nybygging, kan aldri
promoteres) og ryddes fra IndexedDB i bakgrunnen. Brukerens egne lagrede kart
røres aldri — de har «Kart bygd med»-merkingen fra v1.0.47.

---

## 2026-07-20 — v1.0.47: Kart stemples med byggeversjon; NVE-rad alltid synlig

Kveldens feilsøking av «innsjøer borte» strandet gjentatte ganger på samme
spørsmål: hvilken app-versjon ble DETTE arket bygd med? Et kart bygd med gammel
kode ser identisk ut med et ferskt — og NVE-innsjø-raden fra v1.0.45 var
usynlig på gamle ark, som var umulig å skille fra «alt ok». Nå: (1) hvert kart
stemples med app-versjonen i metaen (`meta.appVersion`), og Utvikler-fanen
viser «Kart bygd med vX» — i gult med «bygg på nytt for ferske data» når den
avviker fra kjørende app; (2) NVE-innsjø-raden vises alltid når kart-meta
finnes — mangler status, står det eksplisitt at arket er bygd før v1.0.45 og
må bygges på nytt.

---

## 2026-07-20 — v1.0.46: Robust NVE-paginering, verifisert mot 33 400 innsjøer

NVE-pagineringen antok sidestørrelse («fikk færre enn forespurt → siste
side») — skjørt mot enhver server-konfigurasjon. Nå pagineres det på serverens
eget `exceededTransferLimit`-flagg med objectid-dedup (en server som ignorerer
`resultOffset` gir stopp, ikke dobling), og eventuell avkutting rapporteres i
NVE-innsjø-statusen («AVKUTTET»). CI-verifisert mot ekte NVE: gigantisk bbox
(halve Østlandet) ga 33 400 innsjøer over 17 sider på 66 s, med flagget
bekreftet til stede i geojson-svar. Merk: «innsjøer borte»-kartene fra tidligere
i kveld skyldtes IKKE paginering, men kart-fliser bygd i overgangsvinduet rett
etter v1.0.44-deployen (gammel klient lette etter FGB-filer som var fjernet fra
gh-pages) — kart bygd HELT på nytt med oppdatert app henter alt live fra NVE.

---

## 2026-07-20 — v1.0.45: NVE-innsjø-status i Utvikler-fanen + retry

Etter v1.0.44 manglet innsjøer på kart bygd rett etter deployen (Nesøytjern,
Setten). CI-verifisering viser at hele NVE-løypa er frisk (query gir Setten
med 38 øy-hull, CORS ok, full headless-bygging gir vann) — feilen skjer stille
på enheten i hente-øyeblikket. To sannsynlige årsaker: klienten kjørte fortsatt
v1.0.43 (som leter etter FGB-filene som ble fjernet fra gh-pages), eller et
forbigående nett-/NVE-glipp. Nå: (1) `fetchN50Water` prøver to ganger før den
gir opp, og (2) utfallet rapporteres i kart-metaen og vises i Utvikler-fanen
som «NVE-innsjø: OK — N innsjøer» eller «FEILET: <melding>» — samme grep som
Sjøkart-WFS-statusen, så mobil-feil ikke lenger er usynlige. Kart som mangler
innsjøer må bygges på nytt (SVG-en er lagret uten dem).

---

## 2026-07-20 — v1.0.44: Innsjøer live fra NVE — full detalj, bake-apparatet fjernet

v1.0.43s ~5 m-forenkling gjorde små øyer/skjær komisk kantete (Munkeskjæra i
Setten: hytter «utenfor» øya). Rot-årsaken til hele det statiske apparatet var
at N50 vektor-WFS ble avviklet — men CI-diagnose viste at NVE Innsjødatabasen,
spurt via ArcGIS REST `query` på bbox (ikke `identify`, som mister hull),
leverer innsjø-polygoner med øy-hullene intakte i FULL N50-detalj
(Setten-ringen: 1861 punkter, identisk med uforenklet N50) og med CORS.
`fetchN50Water` henter nå innsjøene live ved kart-bygging (som Overpass og DEM
allerede gjør). Hele FGB-bake-apparatet er fjernet: bake-script, workflows og
~408 MB statiske data ut av repoet, `flatgeobuf`-avhengigheten droppet. Ingen
forenkling, ingen terskler — og kartet virker i hele landet uten bakte filer.

---

## 2026-07-20 — v1.0.43: N50-innsjøer for hele landet (per-fylke)

N50-vann-datasettet dekket bare Akershus (én FlatGeobuf). Nå bakes hele landet:
CI-scriptet laster ned N50 for alle fylker og skriver ÉN FlatGeobuf per fylke
(`public/data/n50-water/<fylkeskode>.fgb`) pluss et manifest (`index.json`) med
hver fils bbox. Klienten leser manifestet, velger fila(ene) som overlapper
kart-bboxen, og spør hver på bbox via HTTP Range — så bare relevante utsnitt
lastes. Datasettet er KUN innsjøer (Innsjø + InnsjøRegulert): elve-/bekkeflater
tegnes fra OSM-linjer som før, og sjøen kommer autoritativt fra DEM
(`seaFromDem.js`) + Sjøkart. Innsjøene er selve tyngden (Norge er ekstremt
innsjø-tett), så omrissene forenkles til ~5 m — sub-piksel i kartskala, men
halverer datasettet til ~350 MB. Ekte øyer (Kolstadøya i Setten) beholdes som
ekte hull i hele landet, uten terskler eller heuristikk; kun holmer < ~5 m
glattes bort. Skulle et innsjø-tett fylke likevel bli > 95 MB, deles fila i
bbox-fliser (`<fylke>-<n>.fgb`) — hele innsjøflater tas med i hver flis (ingen
klipping), så øy-hull forblir intakte.

---

## 2026-07-20 — v1.0.42: Behold kartnavn ved ombygging

«Bygg om dette området i valgt størrelse» (long-press på nullstill-knotten)
døpte kartet om til «Kart». Årsaken: koden leste navnet fra `meta` (som ikke
har det), ikke fra `mapTitle` (lagringen). Nå beholdes kartets navn — stedsnavn
+ dato, f.eks. «Mjøsa 19. juli» — ved ombygging.

## 2026-07-20 — v1.0.41: N50-vann vinner over OSM/NVE der det finnes (Kolstadøya)

Kolstadøya i Setten manglet fortsatt selv om N50-datasettet har øya som et ekte
hull. Årsaken: OSM (og NVE) leverer SAMME innsjø uten de riktige hullene, og
siden hvert vann-polygon males opakt kunne en slik hull-løs kopi males OPPÅ og
dekke øya igjen (Landøya/Bolstadøya traff tilfeldigvis ikke). Nå er N50-vann
autoritativt der det har dekning: `createMapFlow` samler N50-vannets ytre ringer
og undertrykker overlappende OSM- (også navngitte) og NVE-ferskvann per flate,
så bare N50-polygonet med de korrekte øy-hullene rendres. Utenfor N50-dekning
beholdes OSM/NVE som før.

## 2026-07-20 — v1.0.40: N50-vann fra eget statisk datasett (øyer som ekte hull)

Innsjø-øyer (Kolstadøya i Setten) kommer nå fra autoritativ N50-geometri der
øya er et ekte hull i vannet — ingen terskler eller DEM-gjetting. Siden
Kartverkets N50 vektor-WFS er avviklet, bakes N50-vann i CI
(`scripts/build-n50-water.mjs` + workflow) fra Geonorges Nedlasting-API: vann-
flatene (Innsjø/InnsjøRegulert/ElvBekk/Havflate) trekkes ut med `ogr2ogr`,
reprojiseres til EPSG:4326 og skrives til `public/data/n50-water.fgb`
(FlatGeobuf). `fetchN50Water` leser fila på bbox via `flatgeobuf` (HTTP Range,
laster bare utsnittet) og konverterer gjennom den hull-bevarende
`geojsonToWays` → relation(outer+inner) → mapBuilder klipper øyene via evenodd.
Første datasett dekker Akershus (~4,5 MB); flere fylker kan bakes ved å kjøre
workflowen med annen `--area`. Den avviklede WFS-koden er fjernet.

## 2026-07-20 — v1.0.39: Fjernet DEM-basert øy-gjetting

Reverterer den DEM-avledede øy-karvingen fra v1.0.38. Den løste ikke Kolstadøya
i praksis, og den hvilte på terskelverdier («meter over vann», «minimum
øystørrelse») som er skjøre og feil verktøy for å avgjøre om en øy finnes — en
øy skal komme fra autoritativ vektor-geometri, ikke gjettes fra høydemodellen.
Fjernet `lib/lakeIslands.js` og krokene i `mapBuilder`. Øy-problemet løses i
stedet ved å gi den eksisterende pipelinen ekte N50-vann-geometri (der øyer er
indre ringer) fra et eget, statisk hostet datasett — se plan.

## 2026-07-20 — v1.0.38: Øyer i innsjøer karves ut fra høydemodellen

Innsjøer med øyer (Kolstadøya i Setten) ble malt som én solid blå flate over
øyene. Kartverkets N50 vektor-WFS — som modellerte innsjø-øyer som hull — er
avviklet, og verken NVE-innsjødatabasen eller OSM leverer øyene pålitelig. Men
øyene stiger over vannflaten, og det ser høydemodellen (DEM) vi allerede
henter. Ny `lib/lakeIslands.js` (`islandHolesForLake`) detekterer terreng som
stikker opp over innsjøens vannivå innenfor innsjø-polygonet — robust mot både
«vann leses som en flat høyde» og «vann er nodata» i NHM_DTM — og mapBuilder
karver de områdene ut som hull (fill-rule=evenodd) i innsjø-flaten (ISOM 301).
Da skinner land, relieff og høydekurver under vannet gjennom der øya ligger.
Kun ekte DEM, kun innsjøer over ~5 ha, og kun der kilden ikke allerede har
øy-hull. Løser øyene uten runtime-avhengighet til Kartverkets vektortjenester.

## 2026-07-20 — v1.0.37: Behold øy-hull fra NVE-innsjøer

NVE-innsjøer med øyer (f.eks. Kolstadøya i Setten) kunne miste øya og bli malt
som én solid vannflate. Årsaken: NVEs `identify?layers=all` returnerer samme
innsjø fra flere lag — noen generalisert uten øy-hull, andre med — og dedup-en
beholdt alltid den FØRSTE varianten. Kom den hull-løse først, ble øya forkastet.
Nå beholdes varianten med FLEST ringer (dvs. med øy-hull) når duplikater slås
sammen, uansett rekkefølge; navnet løftes fortsatt med fra et duplikat-lag.

Merk: dette forutsetter at NVE faktisk leverer øya som hull i minst ett lag.
Bakgrunn: N50-vektor-WFS-en (`wfs.n50_kartdata`) er avviklet av Kartverket, så
NVE er nå eneste autoritative vektorkilde for innlands-innsjøer med øyer.

---

## 2026-07-20 — v1.0.36: Kraftlinjer som eget kartlag

Kraftlinjer er nå et eget kartlag («Kraftlinjer», default PÅ) og tegnes som på
ut.no/Norgeskart — en tynn svart strek med jevne, tverrgående kryssmerker — så
laget skiller seg ut og fungerer som orienterings-landemerke. Tidligere lå
kraftlinjer sammen med gjerder i «Gjerde / kraft»-laget, som er skrudd av i
Tur-forhåndsvalget, så de forsvant på vanlige turkart. Overpass-spørringen
henter nå både `power=line` og `power=minor_line` (distribusjonslinjer), så alle
kraftlinjer kommer med, ikke bare de store transmisjonslinjene. «Gjerde / kraft»
heter nå bare «Gjerde».

---

## 2026-07-20 — v1.0.35: Øyer i innsjøer forsvant ikke lenger

Innsjøer med øyer (f.eks. Kolstadøya og Bolstadøya i Setten) ble malt som én
solid vannflate der øyene manglet helt, sammenlignet med ut.no. Årsaken var at
N50-vann-konverteringen (`geojsonToWays`) bare tok ytre ring og forkastet
hull-ringene i GeoJSON-polygonene — øyene er nettopp hull i vannet. Nå
emitteres polygoner med hull som en relation med `outer`- og `inner`-ringer,
slik at mapBuilder klipper øy-hullene via evenodd (samme vei som OSM-
multipolygoner). Polygoner uten hull forblir `way` så navn-baserte
sammenslåinger (Hestesund-splittede innsjøer) fungerer som før.

---

## 2026-07-19 — v1.0.34: Stedsnavn på «lag kart der jeg står»

Nye kart laget fra egen GPS-posisjon får nå navn etter nærmeste stedsnavn i
stedet for «Din posisjon». Et reverse-geokall (Nominatim) slår opp koordinaten
og velger det mest lokale leddet — grend/gård før tettsted før kommune — så
kartet blir f.eks. «Stormoen 19. juli». Oppslaget er best-effort: feiler det
(offline eller tjeneste nede) faller vi tilbake til «Min posisjon» som før.
Lagt til `reverseGeocode` og `nearestPlaceLabel` i `lib/geocode.js`.

---

## 2026-07-19 — v1.0.33: Gi kart nytt navn

Kart kan nå døpes om — både fra «Mine kart» på forsiden og inne i et åpent kart.
På forsiden har hvert kort fått en blyant-knapp ved siden av søppelbøtta; i kart-
visningen er navne-chipen i toppbaren blitt trykkbar (innebygde kart som Vardåsen
kan ikke gis nytt navn siden de ikke ligger i lagringen). Begge åpner det samme
bunn-arket (`RenameMapDialog`) med feltet forhåndsutfylt. Lagringen fikk en ny
`renameMap(id, navn)` som oppdaterer både `maps` (kilden) og det lette `meta`-
storet i samme transaksjon, så lista og det åpne kartet viser samme navn straks.

---

## 2026-07-19 — v1.0.32: «Installer som app»-knappen dukker nå faktisk opp

Knappen manglet i Chrome/Edge på Android. Årsaken var timing: `beforeinstallprompt`
fyres nøyaktig én gang og ofte før Vue er montert, mens `usePwaInstall` festet
lytteren sin i `onMounted` og holdt privat state per kall. Fyrte eventet før
mount — eller navigerte du til en side (som Om) som ble montert etter at eventet
alt var fyrt — mistet vi det og `canInstall` ble aldri sann. Nå fanges eventet av
en tidlig inline-lytter i `index.html` (før bundelen lastes) og stashes på
`window`, og `usePwaInstall` er gjort om til en delt singleton som leser stashen
ved oppstart og deler samme reaktive state på tvers av alle sider.

---

## 2026-07-19 — v1.0.31: Bedre iPad-deteksjon for installasjonsveiledning

iPad på iPadOS 13+ melder seg som «Macintosh» i user agent-strengen, så den
rene `/iPad|iPhone|iPod/`-sjekken i `usePwaInstall` bommet på iPad — brukeren
fikk verken «Installer som app»-knappen eller iOS-veiledningen. Deteksjonen
fanger nå også opp en «Macintosh»-UA med flerpunkts-touch (`maxTouchPoints > 1`),
som i praksis er en iPad, mens ekte pekeskjerm-frie Mac-er (0 touch-punkter)
holdes utenfor.

---

## 2026-07-19 — v1.0.30: Installasjonsknapp på Om-siden + første-gangs varsel

Å installere Så i lende som app er nå gjort mer intuitivt. Om-siden har fått en
«Installer som app»-knapp rett under innledningsteksten — samme diskrete drakt
og tekst som forsiden — som kun vises når appen ikke alt kjører installert
(standalone) og nettleseren faktisk tilbyr install (Chrome/Edge/Android) eller
på iOS med manuell veiledning. I tillegg viser appen ett native dialog-varsel
første gang den åpnes uinstallert, uansett hvilken URL brukeren lander på; ved
avvisning lagres et flagg i localStorage (`lende-install-prompt-dismissed`) så
meldingen aldri kommer igjen.

---

## 2026-07-18 — v1.0.29: Fjernet omtale av Vannmålestasjoner i Om-siden

Om-siden («Mer enn bare kart») reklamerte for kartlaget Vannmålestasjoner med
sanntids vannføring, vannstand og temperatur fra NVE HydAPI. Laget ligger
imidlertid i dvale i produksjon fordi HydAPI krever en API-nøkkel som ikke bør
bakes inn i den offentlige, statiske bundelen på GitHub Pages — så funksjonen
gir ingenting for vanlige brukere ennå. Avsnittet er fjernet inntil en
server-side proxy er på plass som holder nøkkelen skjult. Innsjø-fakta ved
long-press (NVE Innsjødatabase, virker uten nøkkel) er ikke berørt.

---

## 2026-07-17 — v1.0.28: Slutt på fantom-«hull» ved utvidelse og scrolling

«Fyll hullene»-banneret dukket stadig opp med hull som ikke fantes — også når
ingen utvidelse var avbrutt. Årsaken var hull-deteksjonen: den regnet ENHVER
tom celle inni mosaikkens omsluttende rektangel som et hull. Etter en avbrutt
utvidelse, eller bare ved fri panorering (der en nabo-flis auto-promoteres til
aktiv og cachen kappes), blir flis-settet ikke-rektangulært — og en diagonal
rekke fliser (f.eks. tre fliser på skrå) ga da flere «hull» for celler brukeren
aldri bygde. «Fyll hullene» prøvde så å bygge utsnitt ingen ba om. Nå regnes en
celle kun som hull hvis den er OMSLUTTET av bygde fliser på en hel akse (flis i
vest OG øst, eller nord OG sør) — genuint innelukkede hull midt i kartet fanges
fortsatt, mens diagonale/L-formede perimeter-celler ikke lenger utløser
banneret.

---

## 2026-07-17 — v1.0.27: Kartformat og høydekurver i Innstillinger + felles Nullstill

Innstillinger-fanen har nå de samme format-knappene som «Flere valg» i byggeren
(Kvadratisk / Portrett / Utskrift A4) og høydekurve-knappene (5–50 m, med samme
bredde-gating: tette kurver krever smalere kart), plassert rett under
størrelse-slideren. Valgene gjelder alle nye kart fra søk/GPS, «Lag kart der du
er» og «Bygg om»-knappen. En felles «Nullstill»-knapp setter standarden:
4 km bredde, 10 m høydekurver og kvadratisk format — app-standarden for nye
kart er samtidig endret fra 8 til 4 km (raskere bygging). Vardåsen-demokartet
bygges nå i samme standardutsnitt (4 km kvadrat, 10 m).

---

## 2026-07-17 — v1.0.26: Utheving i Om-teksten + CI på pull requests

Innledningsteksten på Om-siden fremhever nå «ymse kartdata» og «ut i lende» i
halvfet, litt lysere skrift, så nøkkelordene (og lende-ordspillet) bærer
setningen ved rask lesing. I tillegg er CI aktivert: en ny GitHub-workflow
kjører testsuiten og produksjonsbygget på hver pull request mot master, så
regresjoner fanges før merge.

---

## 2026-07-17 — v1.0.25: Fikser oppdatering, kartbygging og hull-fylling

Tre feil fra forrige runde rettet. (1) Kartbygging feilet av og til med
«buildSvg-worker-feil» — typisk en transient modul-last i web-workeren rett etter
en deploy; nå faller vi tilbake til synkron bygging i stedet for å feile hardt, så
kartet blir bygd uansett. (2) «Fyll hullene» startet, men fullførte ikke og lot
den oransje meldingen komme tilbake: reparasjonen håndterer nå hver flis for seg,
tegner mosaikken på nytt selv ved delvis feil, og teller hull på nytt etterpå.
(3) «Oppdater» kunne henge på «Oppdaterer …» uten å laste ny versjon (ingen/stale
ventende service worker); nå garanterer vi alltid en reload etter kort tid. Selve
oppdaterings-banneret er dessuten ryddet opp — i arbeid vises én ren linje med
spinner i stedet for en trang knapp med tekst på flere linjer.

---

## 2026-07-17 — v1.0.24: Fullfør ufullstendige kart og fyll mosaikk-hull

To ikke-destruktive reparasjons-verktøy for kart der en bygging ble avbrutt
(reload eller app-lukking midt i flisleggingen). Åpner du et kart som aldri ble
ferdig bygd (kun terreng, `partial`-flagget satt), tilbyr et banner nå «Fullfør
kartet» som bygger det om og fyller inn stier og detaljer. Har mosaikken et hull
— en manglende flis inni det rektangulære bruttokartet — oppdages det ved åpning
og et banner tilbyr «Fyll hullene», som bygger kun de manglende cellene uten å
røre eksisterende fliser. Begge krever nett (knappen gråes ut offline) og sletter
aldri noe. About-teksten er også oppdatert.

---

## 2026-07-17 — v1.0.23: «Oppdater» venter til kartbygging er ferdig

Trykket man «Oppdater» på ny-versjon-banneret mens en flis ble bygd eller
utvidet, reloadet appen midt i byggingen og etterlot et hull i den halvbygde
mosaikken. Nå settes en reload på vent så lenge en bygging pågår: banneret viser
«Ny versjon klar — venter på at kartet blir ferdig», og reloaden utføres
automatisk straks flisleggingen er komplett. Byggestatusen deles mellom MapView
og oppdaterings-banneret via et lite signal i swUpdate.

---

## 2026-07-17 — v1.0.22: Kompassnåla i FAB pekte 180° feil ved rotasjon

Kompass-FAB-en oppe til høyre roterte nåla med feil fortegn (`rotate(-rotation)`)
i forhold til kart-transformen (`rotate(+rotation)`). Ved nullstilt kart så det
riktig ut, men så snart kartet ble rotert speilet nåla seg og pekte motsatt vei
av de trykte «i lende»-kompassrosene — nøyaktig 180° feil ved 90°-rotasjoner.
Nåla bruker nå samme fortegn som kartet, så den peker mot skjerm-nord i takt med
rosene. Heading-modus (enhetskompass) var uendret korrekt og er ikke rørt.

---

## 2026-07-16 — v1.0.21: Kompassrose på «Utvid kart»-knappene

De åtte «Utvid kart»-knappene rundt kartet var store, dominerende blå «+»-sirkler.
De er nå små, diskrete kompassroser — én per himmelretning — der den ene armen
peker retningen knappen utvider og males rød, med teksten «Nord i lende»,
«Nordøst i lende» osv. ved siden (en flørt med app-navnet). Rosene ligger i
kart-rommet og roterer med kartet, så den røde armen alltid viser rett vei i
terrenget, mens teksten mot-roteres til vannrett av samme mekanikk som stedsnavn.
Knappenes funksjon er uendret (bygger ny kartflis i valgt retning), aria-label er
fortsatt «Utvid mot <retning>», og laget fjernes ved print/eksport som før.

---

## 2026-07-16 — v1.0.20: Øy-navn dupliseres ikke lenger (blått + brunt)

Navngitte øyer og holmer (place=island/islet) ble tidligere skrevet ut to
ganger: ett blått, kursivt sjø-navn (sjo-navn-laget) OPPÅ ett brunt, versal
land-navn (omrade-navn-laget). Øyer er land, så navnet hører hjemme i det brune
land-navn-laget — de er nå tatt ut av det blå sjø-navn-laget. Holme-noder uten
egen flate får fortsatt navnet sitt (nå som brunt land-navn på selve punktet),
så ingen øy mister etiketten. Bukt/sund/nes/grunne/skjær er uendret i sjø-navn.

---

## 2026-07-16 — v1.0.19: Nytt kartlag «Vannmålestasjoner» (NVE HydAPI)

Nytt togglebart lag som viser NVEs hydrologiske målestasjoner i kartutsnittet
som blå vanndråper. Trykk på en dråpe for siste vannføring (m³/s), vannstand og
vanntemperatur, med lenke til stasjonens side hos NVE (Sildre). Bygger på den
eksisterende HydAPI-integrasjonen (nveHydApi.js): stasjonslista hentes og caches
per sesjon, filtreres til utsnittet, og markørene tegnes runtime som fredet-
kulturminne-laget. Default av; henter data live og krever en gratis NVE HydAPI-
nøkkel (`VITE_NVE_HYDAPI_KEY`). Laget er i dvale til nøkkelen er satt — og siden
Vite inliner `VITE_`-variabler i det offentlige bundle-t, er aktivering i deploy
en bevisst avgjørelse som ikke er gjort her ennå. Blått tema med egen detalj-skuff.

---

## 2026-07-16 — v1.0.18: «Mer enn bare kart» på Om-siden

Ny infoboks på Om-siden som forklarer long-press-oppslagene: hold på et punkt
og få fakta om stedet fra Store norske leksikon, Wikipedia, Artsdatabanken,
naturtyper/verneområder og NVE — pluss trykkbare kulturminne- og fredet-markører
fra Kulturminnesøk. Vinkler det som en morsom måte å orientere seg og bli kjent
med landskapet på tur.

---

## 2026-07-16 — v1.0.17: Strammet inn Om-teksten

To presiseringer på Om-siden. Navne-forklaringen tar nå bare for seg «lende»
(terreng/landstrekning, av norrønt «lendi») og dropper utgreiingen om «så».
Innledningen sier «bygget fra ekte kartdata» i stedet for «ekte norske
kartdata» — kartdataene kommer fra flere kilder (bl.a. OpenStreetMap, som er
global), så «norske» overdrev opphavet.

---

## 2026-07-16 — v1.0.16: Om-siden virker offline

Om-siden var lazy-lastet, så JS-chunken lå ikke i offline-cachen før man hadde
åpnet `/om` mens man var på nett — resultatet var at info-knappen «ikke gjorde
noe» uten nettforbindelse. Om-siden importeres nå eagerly (bakt inn i oppstarts-
grafen som service-workeren cacher), så den alltid er tilgjengelig offline.
Versjonsnummeret vises fortsatt nederst på siden.

---

## 2026-07-16 — v1.0.15: Ryddet rute-ikonet på turkart-forsiden

Den siste gjenværende forekomsten av det gamle krusedull-rute-ikonet (buet
linje med grønn/rød endepunkt-prikk) satt fortsatt på «Bytt til ruteplanlegger»-
knappen øverst til venstre på turkart-forsiden. Byttet ut med samme rene pil-
venstre-i-sirkel som resten av modus-navigasjonen bruker, så knappen speiler
tilbake-knappen i ruteplanleggerens header.

---

## 2026-07-16 — v1.0.14: Appnavn «Så i lende», Om-side og ryddede headere

Appen har fått sitt egentlige navn i bruk: skrivebordsikonet og alle titler
heter nå «Så i lende» (uttrykket for noe som brer seg utover landskapet — der
«lende» er terrenget), og PWA-snarveien «Rute» heter nå «Ruteplanlegger».
Begge modus-headere viser «Så i lende: turkart» og «Så i lende: ruteplanlegger».
Ny Om-side (`/om`) nås fra en høyrestilt info-knapp i begge headere; i
ruteplanleggeren er lagringsknappen flyttet ett hakk inn for å gi plass. Om-siden
åpner med logoen og forklarer høydekurve-symbolikken og navnets norrøne opphav,
og har to faner — Turkart og Ruteplanlegger — som beskriver hva som er laget,
hvilken teknikk (Kartverket-DEM → d3-contour-høydekurver, canopy-høyde til
vegetasjon, OSM/N50/Sjøkart, graphology/BRouter-ruting, vektor-SVG) og hvilke
rammeverk og datakilder/lisenser som ligger bak.

---

## 2026-07-16 — v1.0.13: Flyplass-kartlag, ryddet rute-snarvei og bedre GPS-hint

Turkartet har fått et nytt togglebart lag «Flyplass» (ISOM-utvidelse 514):
flyplass-areal, apron og helikopterplass (OSM aeroway=aerodrome/apron/helipad)
males som en dempet, nøytral grå flate i terrenget — konvensjonen for asfaltert
flyplass — som stier, konturer og veier legger seg lesbart oppå. Rullebane/
taxebane utelates bevisst siden de som regel er linje-ways som ville blitt
degenererte slivere i polygon-rendereren; aerodrome-flaten dekker uansett hele
feltet. «Åpne ruteplanlegger»-snarveien i turkartets long-press-ark hadde et
rotete rute-glyf-ikon; det er byttet ut med samme «pil venstre i sirkelformet
knapp» som Ruteplanleggerens header-navigasjon, så de to modus-snarveiene deler
samme visuelle kontroll. Til slutt er GPS-feilmeldingen gjort handlingsrettet:
når posisjon ikke finnes (typisk fordi Stedstjenester/GPS er slått av på
enheten) eller tillatelsen er avvist, forklarer toasten hva som må gjøres og gir
en «Prøv igjen»-knapp som re-utløser forespørselen — nettleseren kan ikke skru
på enhetens GPS selv, men et nytt forsøk fanger opp at brukeren nettopp slo den
på.

---

## 2026-07-15 — v1.0.12: Gjenoppta ved app-start, ny ikon-drakt og UI-polering

Appen starter nå der du slapp: sist brukte modus (turkart eller ruteplanlegger)
gjenopptas ved fersk start, og i turkart-modus åpnes sist brukte kart med
gjenopprettet utsnitt (senter/zoom/rotasjon — lagres debounced per kart og
gjenopprettes via samme mekanisme som mosaikk-promoteringen). Deep-lenker og
navigasjon inne i appen berøres ikke. Forsiden fikk modus-knapp i headeren
(snarvei til Ruteplanleggeren, speiler tilbake-knappen der), og headerne heter
nå «Lende: Turkart» og «Lende: Ruteplanlegger» med diskrete kontur-ringer fra
logoen spredt fra øvre venstre hjørne. «Lag turkart»-knappen er grønn.
Logo/favicon/PNG-ikoner er tegnet om: mørkegrå bakgrunn (header-grå) med
høydekurver i Curves-temaets varme gul — PNG-ene er rasterert på nytt fra
icon.svg, og manifestets background_color matcher.

---

## 2026-07-15 — v1.0.11: Edge-mørkemodus-fiks + delings-frys på mottakersiden

To feilrettinger. (1) Edge på Android («Dark mode for nettsteder») og Chromiums
Auto Dark Theme tvangs-inverterte kart-SVG-en: svarte stedsnavn og stiplede
stier ble hvite/usynlige. Siden deklarerer nå `color-scheme: only light`
(meta i index.html + CSS på :root) — den dokumenterte opt-out-en; appens egen
mørke UI bruker eksplisitte farger og er upåvirket. (2) «Del kart og sted»-
lenker manglet avsenderens kart-aspekt, så mottakerens picker falt tilbake til
eget skjermaspekt: en mobil-mottaker av et 10 km-kart ville bygget 8,0 × 17,1
km (137 km²) — klient-side-byggingen av det frøs telefonen. Delingslenken
bærer nå `asp=` (høyde/bredde), og mottakeren bygger samme utsnitt-form
(verifisert i browser: 8,0 × 4,4 km med aspektet, mot 17,1 uten). Gamle lenker
uten `asp` beholder dagens oppførsel.

---

## 2026-07-15 — v1.0.10: Opprydning fullført — renderere, kontekst-oppslag og laste-pipeline i composables

Siste etappe av MapView-oppdelingen: de tre bevisst utsatte blokkene er nå
skilt ut. `useSymbolRenderers` samler alle de imperative SVG-rendererne
(søke-highlight, nærhetsvarsel-markør, måling, stifinner-ruter, annoteringer
med stedsmerke-animasjon, opp-rettede etiketter, GPS-spor, bruker-prikk og
pxToUserUnits). `useContextLookups` eier long-press-gesten, punkt-geometrien
og alle datakilde-oppslagene (NVE, Naturbase/GBIF, NiN, SNL/Wikipedia) med
sine watches. `useMapLoadPipeline` bærer selve orkestreringen — loadMap,
setupHostSvg, terreng-finalize, retry og reveal-animasjonen. `MapView.vue` er
nå 3714 linjer (fra 9123 ved starten — −59 %) og er redusert til skall:
refs, composable-sammenkobling, watch-tabellen og kart-verten. I tillegg til
lint/bygg/testsuite er endringene verifisert med en Playwright-røyktest i
ekte Chromium mot dev-serveren: kart-lasting, alle åtte drawer-faner, søk og
kontekstmenyen (inkl. detalj-inset) kjøres gjennom uten konsollfeil — testen
fanget og fikset to TDZ-feil underveis.

---

## 2026-07-15 — v1.0.9: Hurtigfiks — «autoMapArmed is not defined» ved kart-lasting

v1.0.8-oppdelingen etterlot fire referanser i `MapView.vue` til variabler som
var flyttet inn i composables: `autoMapArmed` (re-armering i loadMap — ga
«Kunne ikke laste kartet» på alle kart), `extendZonesBounds` (mosaikk-
minsteskala), `cachedBandsKey` (relieff-stil-bytte) og timer-oppryddingen i
onUnmounted. Composablene eksponerer nå `armAutoMap`, `extendZonesBounds`,
`invalidateReliefBands` og `teardownMapExtend`, og forelder-scriptet er
verifisert med samme ESLint `no-undef`-sjekk som composablene (den forrige
revisjonen dekket kun template-siden — det var blindsonen).

---

## 2026-07-15 — v1.0.8: Stor opprydning — MapView delt i komponenter og composables

Hoveddelen av den planlagte oppdelingen av `MapView.vue`, samlet i én stor
endring: hele fila er redusert fra 8756 til ca. 5550 linjer uten funksjonelle
endringer. Template-siden er skilt ut i egne komponenter — skalabar/attribusjon,
modus-chips og -bannere, FAB-innstillingspanelet, kulturminne-arket, alle åtte
drawer-fanene (`src/components/drawer/`) og hele long-press-kontekstmenyen
(`src/components/context-menu/`). Script-siden har fått fem nye composables som
mottar forelderens refs destrukturert med uendrede funksjonskropper:
`useDetailInset` (detalj-lupen), `useHeritageLayers` (fredet/kulturminne-WFS),
`useReliefRender` (hillshade), `useGhostTiles` (mosaikk-naboer) og
`useMapExtend` (kant-soner + auto-promotering). Kart-SVG-verten, transform-
eierskapet, watchene og laste-pipelinen ligger fortsatt i `MapView.vue`;
kontekst-oppslagene, symbol-rendererne og laste-pipelinen er kandidater for
senere oppdeling. Alle komponent-grensesnitt er verifisert med automatisk
identifikator-revisjon, og bygg + hele testsuiten er grønn.

---

## 2026-07-15 — v1.0.7: Opprydning — status/feil-overlays skilt ut

Fjerde steg i oppdelingen av `MapView.vue`: de transiente status- og feil-
overlayene (kart-skjelett/laste-pille, «kunne ikke laste», posisjons-status,
«utenfor kartet», detalj-feil og lav GPS-nøyaktighet) er samlet i
`src/components/MapStatusOverlays.vue`. Komponenten tar imot all tilstand som
props og sender ut handlinger (`retry-load`, `retry-details`, `dismiss-*`),
og reproduserer de tre uavhengige v-if/v-else-if-kjedene internt.
Lasteskjelettets scoped-CSS følger med til komponenten. Ingen funksjonell
endring.

---

## 2026-07-15 — v1.0.6: Opprydning — søke-overlay skilt ut

Tredje steg i oppdelingen av `MapView.vue`: søke-overlayet (søkefelt +
treffliste med Nominatim-fallback) er trukket ut til
`src/components/MapSearchOverlay.vue`. Komponenten er presentasjonell — den
tar imot søketilstand som props (`open`, `query`, `results`, `active-index`,
globale treff) og sender ut intensjoner (`select`, `select-global`, `close`,
`keydown`), mens all logikk (indeksering, sentrering, bygg nytt kart,
highlight) blir i forelderen. `query` og `active-index` er toveis via
`v-model`. Komponenten eier sin egen fade-transition og fokuserer feltet når
det åpnes, så `searchInputRef` er borte fra `MapView.vue`. Ingen funksjonell
endring.

---

## 2026-07-15 — v1.0.5: Opprydning — perf-logg-modal skilt ut

Andre steg i oppdelingen av `MapView.vue`: perf-logg-modalen (byggetider fra
localStorage, kun tilgjengelig fra Utvikler-fanen) er trukket ut til
`src/components/PerfLogModal.vue`. Komponenten eier hele perf-logg-konseptet —
den henter og tømmer loggen selv — og forelderen styrer bare synligheten via
`v-model:open`. Både `getPerfLog`/`clearPerfLog`-importen og de fire
hjelpefunksjonene er dermed borte fra `MapView.vue`. Ingen funksjonell endring.

---

## 2026-07-15 — v1.0.4: Opprydning — høydeprofil-modal skilt ut

Første steg i å bryte den massive `MapView.vue` (9000+ linjer) i mindre biter:
den store høydeprofil-modalen som åpnes ved tap på en turs sparkline er trukket
ut til en egen presentasjonskomponent, `src/components/TrackElevationSheet.vue`.
Komponenten tar imot valgt spor og en ferdig beregnet profil som props og
sender ut `close`; forelderen eier fortsatt DEM-en og profil-cachen. Ingen
funksjonell endring — ren strukturell opprydning som etablerer props-inn/
emit-ut-mønsteret for videre oppdeling.

---

## 2026-07-15 — v1.0.3: Nytt ikon — «Høydekurve»

Lende fikk et eget ikon tegnet i kartets eget språk: konsentriske høydekurver i
ISOM-konturbrun på kremgul land (ISOM 001), med toppen forskjøvet opp mot høyre
for en ekte terreng-følelse. Det erstatter det arvede svg-insights-ikonet (gul
topplinje på skifergrå), som var laget for tegneverktøyet, ikke et turkart. Hele
merket ligger innenfor maskable-sirkelen, så ingenting klippes på Android. Nye
`icon.svg` og `favicon.svg` (ren SVG) er kilden; PNG-ene (192/512/maskable-512
og apple-touch 180) er rasterisert fra `icon.svg`.

---

## 2026-07-15 — v1.0.2: «Installer som app» på forsiden

Forsiden (`MapHomeView`) fikk en «Installer som app»-knapp. Den kobler på den
eksisterende composablen `usePwaInstall` (samme som `MapPickerView` og
`GravelPlannerView` bruker), så ingen ny install-logikk er skrevet. Knappen
vises kun når nettleseren faktisk tilbyr PWA-install (Chrome/Edge/Android) eller
på iOS (der den viser en kort manuell veiledning via Del-menyen), og skjules når
appen allerede kjører installert. Klikk gir først en bekreftelses-dialog
(«Installer Lende som webapp?») før nettleserens egen install-prompt utløses.

---

## 2026-07-15 — v1.0.1: Automatisk root-sjekk etter deploy

Deploy-workflowen (`build-vardasen-map.yml`) fikk et nytt steg som poller
`https://gitjanerik.github.io/lende/` etter push til `gh-pages` og feiler
bygget hvis root ikke svarer 200 innen ~200 sekunder. Bakgrunn: innholdet
deployes korrekt til `gh-pages` (index.html, assets, `.nojekyll`, `404.html`),
men en manglende Pages-aktivering ga 404 på selve siden uten at noe fanget det.
Sjekken gjør slike konfigurasjonsbrudd synlige i CI med en tydelig feilmelding
som peker på Settings → Pages. CI har full nettverkstilgang, så dette
verifiseres faktisk der (det kan ikke sjekkes fra sandkassen).

---

## 2026-07-15 — v1.0.0: Lende fødes — kart og ruteplanlegging skilt ut fra svg-insights

Lende er en rendyrket turkart- og ruteplanleggingsapp, skilt ut fra
`gitjanerik/svg-insights` (v12.1.67). Kart-sporet — hele ISOM-pipelinen
(Kartverket WCS DTM/DOM, OSM Overpass, N50, Sjøkart, NVE, Naturbase, GBIF),
ruteplanleggeren med GPX-eksport, MCP-serveren og ~75 testfiler — er flyttet
over uendret i funksjon. Tegne- og font-sporene ble igjen i svg-insights, og
CurveBall-spillet er fjernet. Nytt: forenklede URL-er (`/` er kart-hjem,
`/nytt`, `/rute`), egne lagringsnavn (`lende-*` for IndexedDB og
localStorage — kart fra svg-insights følger ikke med), og `base: /lende/` på
GitHub Pages. Historikk før v1.0.0 ligger i svg-insights sin git-logg.

---

/**
 * kartFlate.js — flatene som ligger PÅ kartet, og blekket som leses av dem.
 *
 * HVORFOR DETTE FINNES (v7.8.18). Kompassnåla har hatt sin egen skive siden
 * v6.5.67: en halvgjennomsiktig hvit (eller zink-grå) rundskive med varmt
 * mørkt blekk. Snarvei-raden hadde en HELT ANNEN flate — `bg-overlay/90`, som
 * er UI-temaets token og altså nesten svart i mørkt tema. To flater som ligger
 * side om side over det samme arket, med hver sin regel, og eieren så det:
 * raden og nåla matchet ikke.
 *
 * TO TING SKILTE DEM, og bare den ene var fargen:
 *
 *   1. VERDIEN. Nåla er `rgba(255,255,255,0.82)`; raden var `#09090b` på 90 %.
 *   2. HVA DE FØLGER — og dette er det viktige. Nåla følger KARTET (`mork` =
 *      arkets valør), raden fulgte UI-TEMAET. Det er to ulike spørsmål: man kan
 *      godt lese et lyst kart i mørkt UI-tema, og da var nåla lys og raden
 *      svart. Å bare kopiere hex-en over ville altså latt dem sprike igjen i
 *      nøyaktig den situasjonen `mork`-propen finnes for.
 *
 * Derfor bor paret her, i ÉN ren modul, og begge flatene spør den. Skal en
 * tredje ting legge seg på arket, spør den samme funksjonene.
 *
 * FRA v9.0.2 FØLGER KNAPPENE UI-TEMAET, IKKE ARKET — og det er en bestilling.
 * Topprada (hamburger, kompass, søk), dokka og hintene er appens knapper, og
 * de skal se ut som appen: lyse i lyst tema, mørke i mørkt, også når kartet
 * står i motsatt valør («Natt» på kartet i lyst UI). `mork` er derfor
 * UI-temaets valør hos dem. Det som TEGNES PÅ arket — linjalen — følger
 * fortsatt arket, for der er det arket som er bunnen.
 *
 * Prisen er at flata og arket kan stå i HVER SIN valør, og da er det arket som
 * trekker kontrasten ned gjennom alfaen. Den lette skiva har derfor en tettere
 * utgave for nettopp det tilfellet (`KART_SKIVE_LETT_KRYSS`), og testen måler
 * hver flate mot HVER kart-bunn, ikke bare mot dem i samme valør.
 *
 * ALFAEN ER IKKE PYNT. En ugjennomsiktig flate blir en klistrelapp på kartet;
 * på 0,82 leses den som en del av arket, og terrenget under aner man.
 *
 * Ren modul: ingen DOM, ingen Vue, ingen farge-logikk utenfor tabellen.
 */

/**
 * Skiva — flata som legger seg på arket. Alfaen er bakt inn.
 *
 * DEN MØRKE VALØREN ER DYPERE FRA v7.8.20, og det er en bestilling: zink-700
 * (`#3f3f46`) er en MIDTGRÅ, og en midtgrå flate med off-white blekk på leses
 * som en avslått kontroll — eieren meldte at «alt ser disabled ut». Grått er
 * fargen appen bruker på det som ikke virker. Flata er nå zink-900-nær og
 * blekket nær hvitt: samme materiale, men som MØRKT GLASS framfor grå plast,
 * og kontrasten mellom flate og innhold er større, ikke mindre.
 */
export const KART_SKIVE = {
  lys:  'rgba(255,255,255,0.82)',
  mork: 'rgba(26,26,30,0.82)',
}

/**
 * Samme materiale, LETTERE — til de STORE flatene.
 *
 * Hvorfor to vekter av én farge: alfa oppleves etter AREAL. 0,82 på en 48 px
 * kompassnål er en skive man knapt merker; den samme alfaen over snarvei-raden
 * er turkartets største overlegg, midt i toppen av arket der man leser, og da
 * er den tung. Eieren ba om «et par knepp» mer gjennomsiktighet på raden, og
 * det er nettopp den forskjellen: nåla skal fortsatt kunne leses som en egen
 * ting i hjørnet, raden skal la kartet komme igjennom.
 *
 * PRISEN ER MÅLT OG BEVISST. Jo lettere flata er, jo mer av kontrasten under
 * teksten kommer fra ARKET og ikke fra skiva — og arket kan ha en høydekurve
 * eller en sjø der som helst. `kartFlate.test.js` måler mot hver kart-BUNN
 * katalogen har, altså den dominerende flata, men den kan ikke måle en strek
 * som tilfeldigvis ligger under en etikett. Går man lettere enn dette, er det
 * lesbarheten som betaler.
 *
 * OG DET ER NØYAKTIG DET SOM SKJEDDE PÅ 0,55 (v7.8.23). Eieren meldte fra felt,
 * med skjermbilder fra Søndre Krokvannet: et stort stedsnavn som glir inn under
 * raden slår knappeteksten nesten ut. Testen kunne ikke se det — et stedsnavn ER
 * en strek som tilfeldigvis ligger under en etikett, altså nøyaktig unntaket
 * avsnittet over beskriver. Ett knepp tettere (0,68) tar bakgrunnsstøyen —
 * kurver og skravur — mens det STORE svarte er tatt der det hører hjemme, i
 * kartet: `useNavnLod` mater raden inn som en hindring i navne-declutteren, så
 * et navn ikke plasseres under den i det hele tatt. To grep mot to ulike
 * problemer; ingen av dem er en uskarphet, som ville gjort uttrykket tyngre enn
 * begge.
 */
export const KART_SKIVE_LETT = {
  lys:  'rgba(255,255,255,0.68)',
  mork: 'rgba(26,26,30,0.68)',
}

/**
 * Den lette skiva når flata og arket står i HVER SIN valør (v9.0.2).
 *
 * En lys flate over et mørkt ark slipper mørket gjennom, og en mørk flate over
 * et lyst ark slipper lyset gjennom — begge veier mot blekket. På 0,68 målte
 * tredje blekk-nivå 2,8:1 i det verste krysset; 0,86 gir 5,3:1. I SAMME valør
 * er 0,68 uendret: der hjelper arket kontrasten i stedet for å spise den.
 */
export const KART_SKIVE_LETT_KRYSS = {
  lys:  'rgba(255,255,255,0.86)',
  mork: 'rgba(26,26,30,0.86)',
}

/**
 * Skiva UTEN alfa — bare til tekst som står PÅ blekket, altså motsatt vei av
 * alt annet her («Ferdig»-knappen i sorterings-modus er den ene i dag).
 *
 * En halvgjennomsiktig tekstfarge over en ugjennomsiktig flate slipper flata
 * under gjennom bokstavene, og et ord i 11 px tåler ikke det. Verdien er
 * skivas egen kjerne, så paret leses som samme materiale snudd.
 */
export const KART_SKIVE_OPAK = {
  lys:  '#ffffff',
  mork: '#1a1a1e',
}

/**
 * Blekket som leses av skiva, i tre nivåer.
 *
 * Nivåene er samme idé som `--color-ink-2/-3` i style.css og finnes av samme
 * grunn: hierarki skrevet som OPASITET komponerer mot ulik bunn i de to
 * valørene, så «tredje nivå» ville vært to ulike kontraster med ett navn. Faste
 * farger per valør, målt i `kartFlate.test.js` mot de ytterste kart-bunnene
 * katalogen har — den lyseste av de mørke arkene og den mørkeste av de lyse.
 *
 * Bare `ink` og de to nivåene brukes; et fjerde ville vært et nivå ingen flate
 * har bruk for og en verdi ingen måler.
 */
export const KART_BLEKK = {
  lys:  { ink: '#1c1917', ink2: '#443f3b', ink3: '#5c554f' },
  // NÆR HVITT OG IKKE OFF-WHITE (v7.8.20). `#e4e4e7` på en midtgrå flate var
  // halvparten av «disabled»-inntrykket: to nabotoner i samme grå familie
  // leses som nedtonet innhold, uansett hvor mye kontrast tallene sier det er.
  mork: { ink: '#f4f4f5', ink2: '#d4d4d8', ink3: '#b0b0b8' },
}

/** Skiva i valøren `mork`. Den holder AA mot hver kart-bunn, i begge valører. */
export function kartSkive(mork) {
  return mork ? KART_SKIVE.mork : KART_SKIVE.lys
}

/** Skivas ugjennomsiktige kjerne — til tekst som står på blekket. */
export function kartSkiveOpak(mork) {
  return mork ? KART_SKIVE_OPAK.mork : KART_SKIVE_OPAK.lys
}

/**
 * Den lette skiva, til store flater. `kryss` = arket står i motsatt valør av
 * flata; se `KART_SKIVE_LETT_KRYSS`.
 */
export function kartSkiveLett(mork, kryss = false) {
  const tab = kryss ? KART_SKIVE_LETT_KRYSS : KART_SKIVE_LETT
  return mork ? tab.mork : tab.lys
}

/** Blekk-nivåene som leses av skiva i valøren `mork`. */
export function kartBlekk(mork) {
  return mork ? KART_BLEKK.mork : KART_BLEKK.lys
}

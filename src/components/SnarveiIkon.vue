<script setup>
// Ikonene til snarvei-raden, samlet ett sted (v6.6.0). De sto som sju
// innrykkede <svg>-blokker midt i MapView-malen; nå trengs de tre steder —
// raden, nedtrekket og sorterings-lista — og en kopi per sted er en kopi som
// kommer i utakt.
// STREK- OG RELIEFF-IKONENE ER UTE (v7.4.0), og med dem `bue`-propen: den bar
// knott-gaugens geometri for de to gruppe-pillene, og pillene er slettet. Strek
// og relieff er innstillinger og bor i Innstillinger → Stil.
defineProps({
  id: { type: String, required: true },
})
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
       stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon v-if="id === 'stifinner'" points="3 11 22 2 13 21 11 13 3 11"/>
    <template v-else-if="id === 'runde'">
      <path d="M3 12a9 9 0 1 0 9-9"/><polyline points="3 4 3 9 8 9"/>
    </template>
    <template v-else-if="id === 'maaling'">
      <circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/>
      <line x1="6.4" y1="17.6" x2="17.6" y2="6.4" stroke-dasharray="2 2.5"/>
    </template>
    <template v-else-if="id === 'tre-d'">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/>
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>
    </template>
    <template v-else-if="id === 'annotering'">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>
    </template>
    <template v-else-if="id === 'sporing'">
      <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
      <circle cx="12" cy="12" r="8"/>
    </template>
    <template v-else-if="id === 'stier'">
      <circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/>
      <path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>
    </template>
    <template v-else-if="id === 'sok'">
      <circle cx="11" cy="11" r="7"/>
      <line x1="20" y1="20" x2="16.65" y2="16.65"/>
    </template>
    <!-- Posisjonen er PIN-en fra de runde knappene (v6.5.70), med
         hullet som en ekte utstansing; kompassnåla roteres av kallstedet, så
         den må peke rett OPP i hvile.
         NORD ER RØDT OG SØR ER HVITT (v6.6.2), som på ethvert fysisk kompass —
         en fylt/åpen halvdel sier bare at nåla har en retning, ikke HVILKEN.
         Rødt er derfor bakt inn og arver ikke `currentColor`: knappen er hvit
         på grønt når posisjonen står på, og en nord-ende som følger med der
         ville mistet nettopp det den er til for. Nåla fyller nesten hele
         viewBoxen — den er den ene av de sju ikonene som bærer to farger, og
         under ~10 px blir waisten en strek. Posisjonen er en vanlig snarvei
         fra v7.1.0; kompasset står igjen i den faste venstregruppen. -->
    <template v-else-if="id === 'posisjon'">
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"/>
      <circle cx="12" cy="10" r="3"/>
    </template>
    <template v-else-if="id === 'kompass'">
      <polygon points="12 1.4 17.2 12 12 9.4 6.8 12" fill="#ef4444" stroke="none"/>
      <polygon points="12 22.6 17.2 12 12 14.6 6.8 12" fill="currentColor" stroke="none"/>
    </template>
    <!-- De to eksterne (v6.6.5). Formene sier HVOR man havner og ikke hvem
         tjenesten er: en varde med T-merket er norsk merket løype, et brettet
         kart er kartet «der ute». Ingen logoer — de er andres varemerker, og
         de ville dessuten vært det eneste fargede i et sett med streker. -->
    <template v-else-if="id === 'utno'">
      <path d="M4 20h16"/><path d="M12 20V9"/>
      <path d="M12 4.5h6l2 2.2-2 2.3h-6z"/><path d="M12 4.5H6L4 6.7l2 2.3h6"/>
    </template>
    <template v-else-if="id === 'gmaps'">
      <path d="M9 4 3 6.2v13.6L9 17.6l6 2.2 6-2.2V4l-6 2.2z"/>
      <path d="M9 4v13.6M15 6.2v13.6"/>
    </template>
    <!-- Chatten (v7.0.0): en snakkeboble med tre prikker. Ingen Lende-logo —
         logoen var ANKERET, og et ikon som ser ut som appen selv sier «hjem»
         og ikke «spør».
         FORMEN ER TEGNET OM (v7.7.3), og begge feilene var geometri, ikke smak.
         Bobla var en sirkel med en lang hale ned mot venstre, og halen dro
         tyngdepunktet med seg: målt i Chromium lå glyfen på y 6,98…21,5 i
         24-boksen, altså med sitt midtpunkt 2,24 px UNDER boksens. Knappen
         midtstiller boksen (`place-items-center`), ikke tegningen inni den, så
         den skjevheten er nøyaktig den man ser — og FAB-en zoomer hele knappen,
         så på 200 % er den 4,5 px. Nå er glyfen en avrundet boks med hale,
         3…21 i x og 4…20 i y, altså symmetrisk om 12/12.
         Prikkene var r 0,7 — 1,4 px brede ved 24 px, mot en 2 px strek rundt —
         og det var «utydeligheten». De er r 1,1 og står i BOBLAS midtfelt
         (y 10,25), ikke i glyfens: halen hører til formen, ikke til teksten. -->
    <template v-else-if="id === 'chat'">
      <path d="M6.5 4H17.5A3.5 3.5 0 0 1 21 7.5V13A3.5 3.5 0 0 1 17.5 16.5H11L7.5 20V16.5H6.5A3.5 3.5 0 0 1 3 13V7.5A3.5 3.5 0 0 1 6.5 4Z"/>
      <circle cx="8" cy="10.25" r="1.1" fill="currentColor" stroke="none"/>
      <circle cx="12" cy="10.25" r="1.1" fill="currentColor" stroke="none"/>
      <circle cx="16" cy="10.25" r="1.1" fill="currentColor" stroke="none"/>
    </template>
    <template v-else-if="id === 'innstillinger'">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.2.62.79 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </template>
    <!-- NATT/DAG (v7.8.6). To ider og ikke ett ikon med en tilstand: snarveien
         VISER handlingen, så cella ber om «natt» når kartet er lyst og «dag»
         når det er mørkt. Månen er samme sigd som den gamle Stemning-fanens
         «Mørkt» (fana er borte fra v7.8.12 — stemningene bor nederst i Stil). -->
    <path v-else-if="id === 'natt'"
          d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>
    <template v-else-if="id === 'dag'">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
    </template>
    <!-- HJELP (v7.8.13): sirkel med spørsmålstegn. Samme ring som «Info», og
         det er med vilje — de to står ved siden av hverandre og svarer på hver
         sin halvdel av samme spørsmål. Krøllen er tegnet og ikke satt som
         tekst: en <text> ville arvet appens fontstack og blitt et annet tegn på
         hver plattform, mens strekbredden her følger de andre ikonene. -->
    <template v-else-if="id === 'hjelp'">
      <circle cx="12" cy="12" r="9"/>
      <path d="M9.3 9.2a2.8 2.8 0 0 1 5.4.9c0 1.9-2.7 2.3-2.7 4"/>
      <circle cx="12" cy="17.2" r="0.6" fill="currentColor"/>
    </template>
    <template v-else-if="id === 'info'">
      <circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/>
      <circle cx="12" cy="8" r="0.6" fill="currentColor"/>
    </template>
  </svg>
</template>

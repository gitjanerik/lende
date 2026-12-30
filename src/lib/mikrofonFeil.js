// Teksten brukeren får når diktering ikke lar seg gjøre. Søsteren til `gpsFeil.js`, delt av
// de to søkefeltene med mikrofon.
//
// Kodene er Web Speech APIets egne (`SpeechRecognitionErrorEvent.error`). «no-speech» og
// «aborted» er normale avslutninger og filtreres bort i composable-en.
export const MIK_FEIL_TEKST = Object.freeze({
  'not-allowed': 'Mikrofonen er ikke tillatt',
  'service-not-allowed': 'Mikrofonen er ikke tillatt',
  'audio-capture': 'Fant ingen mikrofon',
  'network': 'Talegjenkjenningen nådde ikke nettet',
  'language-not-supported': 'Nettleseren har ikke norsk talegjenkjenning',
})

// Rådet er halve poenget: en tillatelse man har avvist én gang blir ikke spurt
// om på nytt, så brukeren må vite HVOR den slås på igjen.
export const MIK_FEIL_RAAD = Object.freeze({
  'not-allowed': 'Trykk på låsikonet i adressefeltet og sett Mikrofon til «Tillat» — eller skriv søket i stedet.',
  'service-not-allowed': 'Trykk på låsikonet i adressefeltet og sett Mikrofon til «Tillat» — eller skriv søket i stedet.',
  'audio-capture': 'Sjekk at en mikrofon er koblet til og ikke i bruk av en annen app.',
  'network': 'Talegjenkjenningen kjører i nettleseren, men trenger nett første gang. Skriv søket i stedet.',
  'language-not-supported': 'Skriv søket i stedet.',
})

export const MIK_UKJENT_FEIL = 'Diktering feilet'

export function mikrofonFeilTekst(kode, fallback = MIK_UKJENT_FEIL) {
  return MIK_FEIL_TEKST[kode] ?? fallback
}

// Etikett + råd som én lesbar setning, til feilboksene under søkefeltene.
export function mikrofonFeilForklaring(kode, fallback = MIK_UKJENT_FEIL) {
  const raad = MIK_FEIL_RAAD[kode]
  return raad ? `${mikrofonFeilTekst(kode, fallback)}. ${raad}` : mikrofonFeilTekst(kode, fallback)
}

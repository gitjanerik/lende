// Tekstene i «Nytt turkart»-skjemaet, slått opp på nøkkel. Mangler en nøkkel, vises
// nøkkelen selv.
const tekster = {
  // ── Del-kart-banner (shareInvite — mottaker av et delt kart) ───────
  'share.invite.title': 'Noen har delt et kart med deg!',
  'share.invite.titlePlace': 'Noen har delt et kart og et sted med deg!',
  'share.invite.titleRoundTrip': 'Noen har delt et turforslag med deg!',
  'share.invite.body': 'Trykk «Lag turkart», så får du en nøyaktig kopi. God tur!',
  'share.invite.bodyPlace': 'Trykk «Lag turkart» — du får en nøyaktig kopi med stedet markert. Utsnittet er låst så stedet ikke går tapt.',
  'share.invite.bodyRoundTrip': 'Trykk «Lag turkart» — du får samme kart med rundturen tegnet inn og klar til å følges. God tur!',
  'share.invite.marking': 'Markering: {name}',
  'share.invite.cancel': 'Avbryt delt kart',
  'share.invite.installCheckbox': 'Installer kartappen for en bedre opplevelse',
  'share.invite.installInfoLabel': 'Hva betyr det?',
  'share.invite.installInfo': 'Installasjon legger kartappen på hjemskjermen din, så den åpner i fullskjerm og fungerer offline. Du kan også gjøre dette senere fra forsiden.',

  // ── MapPickerView ───────────────────────────────────────────────────
  'picker.previewLockedHintShared': 'Forhåndsvisning — låst til det delte kartutsnittet',
  'picker.searchLockedPlaceholderShared': 'Søk låst — du åpner et delt kart',
  'picker.makeMap': 'Lag turkart',
  'picker.makeMapInstall': 'Installer som app og lag kart',
}

/** `params` fyller inn `{navn}` i teksten. */
export function t(key, params = {}) {
  let text = tekster[key] ?? key
  for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v))
  return text
}

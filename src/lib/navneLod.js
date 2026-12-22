// Navne-LOD-ens tall, delt av appen (useLodTuning, useLabelDensity, useNavnLod)
// og kartflata (lib/kartflate), så de to velger navn etter samme regel.

// Zoom-terskelen for nærmeste trinn og navnebudsjettet per trinn.
export const LOD_DEFAULTS = Object.freeze({ near: 2.5, budgetFar: 60, budgetMid: 130, budgetNear: 250 })

// Navn rett utenfor skjermkanten teller med i budsjettet.
export const NAVN_RAND_PX = 80

// Rutenett-kvoten: høyst K navn per celle på cellPx skjermpiksler.
export const DENSITY_PRESETS = Object.freeze([
  { id: 'lav',     label: 'Lav',     cellPx: 320, K: 1 },
  { id: 'middels', label: 'Middels', cellPx: 240, K: 2 },
  { id: 'hoy',     label: 'Høy',     cellPx: 175, K: 3 },
])
export const DEFAULT_DENSITY = 'middels'

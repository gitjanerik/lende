// Relieff-knottens trinn og antall tone-bånd i skarpt relieff. Delt av appen
// (useKartKnotter) og kartflata (lib/kartflate), så de to tegner samme relieff.
//
// v11.0.44: standarden er 0,35 (trinn 2). Sterkere relieff drukner brune koter
// i skyggesidene, der landform-detaljene bor.
export const RELIEF_STEPS = [0, 0.18, 0.35, 0.48, 0.60, 0.72]
export const RELIEF_DEFAULT_IDX = 2
export const RELIEF_BANDS = 5

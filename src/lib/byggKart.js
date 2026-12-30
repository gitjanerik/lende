// Inngangen til kartbyggeren for grensesnittet. Byggeren er en tredel av JS-en
// kartvisningen ellers laster, og trengs først når noen ber om et kart.
const bygger = () => import('./createMapFlow.js')

export const buildMapFromCenter = async (opts) => (await bygger()).buildMapFromCenter(opts)
export const forhaandshentKartdata = async (opts) => (await bygger()).forhaandshentKartdata(opts)

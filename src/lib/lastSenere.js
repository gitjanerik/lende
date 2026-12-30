import { defineAsyncComponent, h } from 'vue'

const FORSOK = 3

const Feilet = () => h('p', { role: 'alert', class: 'px-4 py-5 text-[14px] text-ink-2' },
  'Fikk ikke lastet innholdet. Sjekk nettet, og prøv igjen.')

/**
 * En komponent som ikke lastes før den vises. `valgfri` på feilen sier til
 * feilhåndtereren i main.js at resten av appen er hel.
 */
export function lastSenere(hent) {
  return defineAsyncComponent({
    loader: () => hent().catch((e) => { throw Object.assign(e, { valgfri: true }) }),
    errorComponent: Feilet,
    onError(_feil, igjen, avbryt, forsok) {
      if (navigator.onLine !== false && forsok < FORSOK) setTimeout(igjen, 400 * forsok)
      else avbryt()
    },
  })
}

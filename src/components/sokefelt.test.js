import { describe, it, expect } from 'vitest'

const kilder = import.meta.glob('../**/*.vue', { query: '?raw', import: 'default', eager: true })
const felt = Object.entries(kilder).flatMap(([fil, kode]) =>
  [...kode.matchAll(/<input\b(?:"[^"]*"|[^">])*>/g)]
    .map((m) => m[0])
    .filter((tagg) => /type="search"/.test(tagg))
    .map((tagg) => ({ fil, tagg })))

describe('søkefelt', () => {
  it('finner søkefeltene', () => expect(felt.length).toBeGreaterThanOrEqual(5))

  // Androids tastatur komponerer ordet til mellomrom eller Enter, og v-model
  // oppdaterer først da. Søk mens man skriver må lese feltet selv.
  it.each(felt)('$fil leser feltet mens ordet skrives', ({ tagg }) => {
    expect(tagg).not.toMatch(/\sv-model/)
    expect(tagg).toMatch(/\s@input=/)
  })
})

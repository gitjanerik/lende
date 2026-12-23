import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const MAPPE = fileURLToPath(new URL('.', import.meta.url))
const uten = (kode) => kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

// Kartflata skal kunne stå i hvilken som helst side: appen, betaen, en test.
// Den får to elementer og skal ikke lete etter flere selv.
describe('kartflata', () => {
  const filer = readdirSync(MAPPE).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js'))

  it('består av indeksen, flis-byggeren, kameraet, relieffet, eksporten og kartflata', () => {
    expect(filer.sort()).toEqual(['eksport.js', 'flis.js', 'kamera.js', 'kartflate.js', 'relieff.js', 'virtuellArk.js'])
  })

  it.each(filer)('%s leser ikke dokumentet utenfor elementene den får', (fil) => {
    const kode = uten(readFileSync(MAPPE + fil, 'utf8'))
    expect(kode).not.toMatch(/\b(document|window|globalThis)\b/)
    expect(kode).not.toMatch(/getElementById|localStorage/)
  })
})

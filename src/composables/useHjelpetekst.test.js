import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { hjelpeboble, lesetidMs, skjulHjelp, vHjelp } from './useHjelpetekst.js'

function lagKnapp(tekst) {
  const lyttere = {}
  const attrs = {}
  const el = {
    isConnected: true,
    contains: (n) => n === el,
    matches: () => true,
    getAttribute: (n) => attrs[n] ?? null,
    setAttribute: (n, v) => { attrs[n] = v },
    removeAttribute: (n) => { delete attrs[n] },
    addEventListener: (navn, fn) => { (lyttere[navn] ??= []).push(fn) },
  }
  const send = (navn, felt = {}) => {
    const e = {
      pointerType: 'touch', clientX: 0, clientY: 0, movementX: 1, movementY: 0,
      preventDefault: vi.fn(), stopImmediatePropagation: vi.fn(), ...felt,
    }
    for (const fn of lyttere[navn] ?? []) fn(e)
    return e
  }
  vHjelp.created(el, { value: tekst })
  return { el, send, attrs }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() })
})
afterEach(() => {
  skjulHjelp()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('v-hjelp', () => {
  it('viser teksten ved langt trykk og svelger klikket som følger', () => {
    const { send } = lagKnapp('Avslutt turen')
    send('pointerdown')
    vi.advanceTimersByTime(500)
    expect(hjelpeboble.value.tekst).toBe('Avslutt turen')
    send('pointerup')
    expect(send('click').stopImmediatePropagation).toHaveBeenCalled()
    vi.advanceTimersByTime(lesetidMs('Avslutt turen') + 10)
    expect(hjelpeboble.value).toBe(null)
  })

  it('lar et vanlig trykk gå gjennom', () => {
    const { send } = lagKnapp('Avslutt turen')
    send('pointerdown')
    vi.advanceTimersByTime(100)
    send('pointerup')
    expect(send('click').stopImmediatePropagation).not.toHaveBeenCalled()
    vi.advanceTimersByTime(2000)
    expect(hjelpeboble.value).toBe(null)
  })

  it('svelger ikke et senere tastaturklikk når det lange trykket ikke ga noe klikk', () => {
    const { send } = lagKnapp('Avslutt turen')
    send('pointerdown')
    vi.advanceTimersByTime(500)
    send('pointerup')
    vi.advanceTimersByTime(400)
    expect(send('click').stopImmediatePropagation).not.toHaveBeenCalled()
  })

  it('avbryter når fingeren drar av knappen', () => {
    const { send } = lagKnapp('Avslutt turen')
    send('pointerdown')
    send('pointermove', { clientX: 30 })
    vi.advanceTimersByTime(1000)
    expect(hjelpeboble.value).toBe(null)
  })

  it('venter til musa flytter seg', () => {
    const { send } = lagKnapp('Avslutt turen')
    send('pointerenter', { pointerType: 'mouse' })
    send('pointermove', { pointerType: 'mouse', movementX: 0 })
    vi.advanceTimersByTime(1000)
    expect(hjelpeboble.value).toBe(null)
    send('pointermove', { pointerType: 'mouse' })
    vi.advanceTimersByTime(400)
    expect(hjelpeboble.value.tekst).toBe('Avslutt turen')
  })
})

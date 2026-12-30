import { describe, it, expect } from 'vitest'
import { harCache, tilAnthropic, utenCache } from './anthropic.js'

const verktoy = [{
  type: 'function',
  function: { name: 'sok_sted', description: 'Søk', parameters: { type: 'object', properties: { navn: { type: 'string' } } } },
}]

describe('tilAnthropic', () => {
  it('første runde: system løftes ut, og tools får Anthropic-formen', () => {
    const ut = tilAnthropic({
      messages: [{ role: 'system', content: 'Du er Lende.' }, { role: 'user', content: 'Høyeste punkt?' }],
      max_tokens: 1024,
      tools: verktoy,
    })
    expect(ut.system).toBe('Du er Lende.')
    expect(ut.messages).toEqual([{ role: 'user', content: [{ type: 'text', text: 'Høyeste punkt?' }] }])
    expect(ut.tools).toEqual([{ name: 'sok_sted', description: 'Søk', input_schema: verktoy[0].function.parameters, cache_control: { type: 'ephemeral' } }])
    expect(ut.max_tokens).toBe(1024)
  })

  it('verktøyrunder blir tool_use og tool_result, og rollene veksler', () => {
    const ut = tilAnthropic({
      messages: [
        { role: 'user', content: 'Hvor er Håøya?' },
        { role: 'assistant', content: '', tool_calls: [
          { id: 'a', type: 'function', function: { name: 'sok_sted', arguments: '{"navn":"Håøya"}' } },
          { id: 'b', type: 'function', function: { name: 'sok_sted', arguments: 'ødelagt' } },
        ] },
        { role: 'tool', tool_call_id: 'a', name: 'sok_sted', content: '{"lat":59.68}' },
        { role: 'tool', tool_call_id: 'b', name: 'sok_sted', content: '{"feil":"x"}' },
      ],
    })
    expect(ut.system).toBeUndefined()
    expect(ut.messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user'])
    expect(ut.messages[1].content).toEqual([
      { type: 'tool_use', id: 'a', name: 'sok_sted', input: { navn: 'Håøya' } },
      { type: 'tool_use', id: 'b', name: 'sok_sted', input: {} },
    ])
    expect(ut.messages[2].content).toEqual([
      { type: 'tool_result', tool_use_id: 'a', content: '{"lat":59.68}' },
      { type: 'tool_result', tool_use_id: 'b', content: '{"feil":"x"}' },
    ])
  })

  const toDelt = () => ({
    messages: [
      { role: 'system', content: 'Faste regler.' },
      { role: 'system', content: 'GPS: 59.1, 10.1' },
      { role: 'user', content: 'Hei' },
    ],
    tools: [verktoy[0], { type: 'function', function: { name: 'siste' } }],
  })

  it('cache-markøren står på den faste systemdelen og siste verktøy, aldri på brukerdata', () => {
    const ut = tilAnthropic(toDelt())
    expect(ut.system).toEqual([
      { type: 'text', text: 'Faste regler.', cache_control: { type: 'ephemeral' } },
      { type: 'text', text: 'GPS: 59.1, 10.1' },
    ])
    expect(ut.tools.map((t) => !!t.cache_control)).toEqual([false, true])
    expect(ut.cache_control).toBeUndefined()
    expect(JSON.stringify(ut.messages)).not.toContain('cache_control')
  })

  it('muterer ikke det som kommer inn', () => {
    const inn = toDelt()
    const for_ = structuredClone(inn)
    utenCache(tilAnthropic(inn))
    expect(inn).toEqual(for_)
  })

  it('utenCache fjerner alle markørene og ingenting annet', () => {
    const ut = utenCache(tilAnthropic(toDelt()))
    expect(harCache(ut)).toBe(false)
    expect(ut.system.map((b) => b.text)).toEqual(['Faste regler.', 'GPS: 59.1, 10.1'])
    expect(ut.tools.map((t) => t.name)).toEqual(['sok_sted', 'siste'])
  })
})

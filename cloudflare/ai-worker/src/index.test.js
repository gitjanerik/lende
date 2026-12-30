import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import worker from './index.js'

const HAIKU = 'anthropic/claude-haiku-5.5'
const kropp = {
  messages: [
    { role: 'system', content: 'Fast.' },
    { role: 'system', content: 'Variabel.' },
    { role: 'user', content: 'Hei' },
  ],
  tools: [{ type: 'function', function: { name: 'sok_sted', parameters: { type: 'object' } } }],
}

const kall = (run, vars = {}) => worker.fetch(
  new Request('https://x/api/ai', {
    method: 'POST', headers: { Authorization: 'Bearer t' }, body: JSON.stringify(kropp),
  }),
  { AI: { run }, LENDE_AI_TOKENS: 't', MODEL: HAIKU, REASONING_EFFORT: 'low', ...vars },
)

describe('ai-worker: valgfrie felt', () => {
  let advarsel
  beforeEach(() => { advarsel = vi.spyOn(console, 'warn').mockImplementation(() => {}) })
  afterEach(() => advarsel.mockRestore())

  it('anthropic/ får output_config og ikke reasoning', async () => {
    const run = vi.fn().mockResolvedValue({ content: [] })
    const res = await kall(run)
    expect(run).toHaveBeenCalledTimes(1)
    expect(run.mock.calls[0][1].output_config).toEqual({ effort: 'low' })
    expect(run.mock.calls[0][1].reasoning).toBeUndefined()
    expect(res.headers.get('X-Lende-Utelatt')).toBeNull()
    expect(advarsel).not.toHaveBeenCalled()
  })

  it('andre modeller er uendret: reasoning, og ingen cache-markører', async () => {
    const run = vi.fn().mockResolvedValue({ response: 'hei' })
    await kall(run, { MODEL: '@cf/openai/gpt-oss-120b' })
    expect(run.mock.calls[0][1]).toEqual({ ...kropp, max_tokens: 1024, reasoning: { effort: 'low' } })
  })

  it('tom REASONING_EFFORT sender ikke feltet', async () => {
    const run = vi.fn().mockResolvedValue({})
    await kall(run, { REASONING_EFFORT: '' })
    expect(run.mock.calls[0][1]).not.toHaveProperty('output_config')
  })

  it('avvist felt: kjører om uten, og sier fra i logg og header', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('ukjent felt')).mockResolvedValue({ content: [] })
    const res = await kall(run)
    expect(res.status).toBe(200)
    expect(run).toHaveBeenCalledTimes(2)
    expect(JSON.stringify(run.mock.calls[1][1])).not.toMatch(/output_config|cache_control/)
    expect(res.headers.get('X-Lende-Utelatt')).toBe('output_config, cache_control')
    expect(advarsel).toHaveBeenCalledOnce()
  })

  it('feiler begge, bærer detaljen begge årsakene', async () => {
    const run = vi.fn().mockRejectedValueOnce(new Error('A')).mockRejectedValueOnce(new Error('B'))
    const res = await kall(run)
    expect(res.status).toBe(502)
    expect((await res.json()).detalj).toBe('med output_config og cache_control: A | uten: B')
  })

  it('kvotefeil kjøres ikke om igjen', async () => {
    const run = vi.fn().mockRejectedValue(new Error('429 Too Many Requests'))
    expect((await kall(run)).status).toBe(502)
    expect(run).toHaveBeenCalledTimes(1)
  })
})

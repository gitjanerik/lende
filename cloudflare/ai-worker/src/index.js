// Lende — KI-Worker (Cloudflare Workers AI).
//
// Fase 1 av KI-planen (docs/AI_ARKITEKTUR.md + docs/MCP_REMOTE_CHAT.md):
// ett endepunkt `POST /api/ai` som kjører chat-inferens via Workers AI-
// bindingen (`env.AI`) — ingen ekstern API-nøkkel finnes, så det er ingenting
// å lekke. Tilgang styres av per-bruker-tokens i secreten `LENDE_AI_TOKENS`
// (kommaseparert liste); kall uten gyldig `Authorization: Bearer <token>`
// avvises med 401. CORS er låst til Lende-originene, men CORS er IKKE
// tilgangskontroll (stopper bare nettlesere) — tokenet er den ekte porten,
// og det som beskytter gratiskvoten (10k neurons/dag).
//
// Modellen er en var (MODEL i wrangler.toml) så bytte er en én-linjes deploy,
// jf. leverandør-agnostisk design i AI_ARKITEKTUR.md.

import { harCache, tilAnthropic, utenCache } from './anthropic.js'

const ALLOWED_ORIGINS = new Set([
  'https://gitjanerik.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

const MAX_BODY_CHARS = 500_000
const MAX_OUTPUT_TOKENS = 4096

function corsHeaders(origin) {
  const allow = origin && ALLOWED_ORIGINS.has(origin)
    ? origin
    : 'https://gitjanerik.github.io'
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Expose-Headers': 'X-Lende-Modell, X-Lende-Feil, X-Lende-Utelatt',
    Vary: 'Origin',
  }
}

function json(status, obj, cors) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

// Kvote, kreditt, overlast og tidsavbrudd blir ikke bedre av et enklere kall.
const IKKE_OM_IGJEN = /\b(2021|7007|402|429|503|529)\b|insufficient[^.]*credits|spend(ing)? limit|rate.?limit|too many requests|overloaded|time(d)? ?out|deadline/i

// Innsats og cache-markører er valgfrie felt som skjemavalideringen kan avvise.
// Da kjøres kallet om igjen UTEN dem, og `utelatt` sier fra: ellers ville hvert
// kall gått to ganger uten at noen så det.
async function kjor(env, modell, params) {
  const innsats = (env.REASONING_EFFORT ?? '').trim()
  const felt = modell.startsWith('anthropic/') ? 'output_config' : 'reasoning'
  const valgfrie = [innsats && felt, harCache(params) && 'cache_control'].filter(Boolean)
  const fullt = innsats ? { ...params, [felt]: { effort: innsats } } : params
  if (!valgfrie.length) return { result: await env.AI.run(modell, fullt), utelatt: [] }
  try {
    return { result: await env.AI.run(modell, fullt), utelatt: [] }
  } catch (err) {
    if (IKKE_OM_IGJEN.test(String(err?.message))) throw err
    const navn = valgfrie.join(' og ')
    console.warn(`[lende-ai] ${modell} avviste kallet, prøver uten ${navn}: ${err?.message}`)
    try {
      return { result: await env.AI.run(modell, utenCache(params)), utelatt: valgfrie }
    } catch (err2) {
      throw new Error(`med ${navn}: ${err?.message} | uten: ${err2?.message}`)
    }
  }
}

function validToken(request, env) {
  const auth = request.headers.get('Authorization') ?? ''
  if (!auth.startsWith('Bearer ')) return false
  const token = auth.slice('Bearer '.length).trim()
  if (!token || !env.LENDE_AI_TOKENS) return false
  const tokens = env.LENDE_AI_TOKENS.split(',').map((t) => t.trim()).filter(Boolean)
  return tokens.includes(token)
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    const cors = corsHeaders(origin)
    const url = new URL(request.url)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors })
    }

    // Uautentisert helsesjekk — brenner ingen neurons, brukes til å verifisere
    // deploy uten å dele ut tokens.
    if (request.method === 'GET' && url.pathname === '/health') {
      return json(200, { ok: true, model: env.MODEL ?? null }, cors)
    }

    if (request.method !== 'POST' || url.pathname !== '/api/ai') {
      return new Response('Not Found', { status: 404, headers: cors })
    }
    if (!env.LENDE_AI_TOKENS) {
      return json(500, { error: 'LENDE_AI_TOKENS er ikke satt i Worker-en.' }, cors)
    }
    if (!validToken(request, env)) {
      return json(401, { error: 'Ugyldig eller manglende token.' }, cors)
    }

    const raw = await request.text()
    if (raw.length > MAX_BODY_CHARS) {
      return json(413, { error: 'For stor forespørsel.' }, cors)
    }
    let body
    try {
      body = JSON.parse(raw)
    } catch {
      return json(400, { error: 'Body må være gyldig JSON.' }, cors)
    }
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return json(400, { error: 'Body må ha en ikke-tom `messages`-liste.' }, cors)
    }

    const params = {
      messages: body.messages,
      max_tokens: Math.min(Number(body.max_tokens) || 1024, MAX_OUTPUT_TOKENS),
    }
    if (Array.isArray(body.tools) && body.tools.length > 0) params.tools = body.tools
    if (body.stream === true) params.stream = true

    // ÉN modell, ingen reserve (v8.0.15). Et svar fra en annen modell leses
    // som at chatten er blitt dårligere, så heller et ærlig «ikke tilgjengelig»
    // — `detalj` og X-Lende-Feil bærer årsaken til konsollen og røyktesten.
    const modell = env.MODEL
    let result, utelatt
    try {
      ;({ result, utelatt } = await kjor(env, modell, modell.startsWith('anthropic/') ? tilAnthropic(params) : params))
    } catch (err) {
      const detalj = String(err?.message ?? 'ukjent')
      console.warn(`[lende-ai] ${modell} feilet: ${detalj}`)
      return json(502, {
        error: 'Lende-chatten er ikke tilgjengelig akkurat nå. Prøv igjen om litt.',
        detalj,
      }, { ...cors, 'X-Lende-Feil': detalj.replace(/[^\x20-\x7e]/g, '?').slice(0, 400) })
    }
    const modellHode = {
      'X-Lende-Modell': modell,
      ...(utelatt.length ? { 'X-Lende-Utelatt': utelatt.join(', ') } : {}),
    }

    // Streaming gir en ReadableStream med SSE-bytes; ellers et JSON-objekt.
    // Formen varierer per modell — klassisk Workers AI ({ response }),
    // OpenAI-kompatibel ({ choices }), Responses-API ({ output: [...] }, som
    // gpt-oss bruker) eller Anthropic-blokker ({ content: [...] }). Workeren
    // tolker den IKKE; den sendes rå videre, og klienten (src/lib/lendeAi.js)
    // kjenner alle fire.
    if (params.stream && result instanceof ReadableStream) {
      return new Response(result, {
        headers: { ...cors, ...modellHode, 'Content-Type': 'text/event-stream' },
      })
    }
    return json(200, result, { ...cors, ...modellHode })
  },
}

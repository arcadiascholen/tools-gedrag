import { AiError, type AiErrorCode } from '../src/ai-contract';
import { validateInput, providerInput, checkGeneratedContent, completeParagraph } from './content';
import { checkToken, equal, hash, hmac, issueToken } from './security';
export { BudgetGuard } from './guard';

export interface Env {
  BUDGET: DurableObjectNamespace;
  AI_ENABLED: string;
  ALLOWED_ORIGIN: string;
  TURNSTILE_HOSTNAME: string;
  OPENAI_API_KEY: string;
  TURNSTILE_SECRET: string;
  ACCESS_CODE_HASH: string;
  TOKEN_SECRET: string;
}
const codes: Record<AiErrorCode, number> = { invalid_input: 400, unauthorized: 401, unavailable: 503, limit: 429, timeout: 504, provider: 502 };
const MODEL = 'gpt-6-luna';
async function jsonLimited(request: Request | Response, max: number): Promise<unknown> {
  if (!request.body) throw new AiError('invalid_input');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) { await reader.cancel(); throw new AiError('invalid_input'); }
      chunks.push(value);
    }
    const all = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.length; }
    return JSON.parse(new TextDecoder().decode(all));
  } catch (error) { if (error instanceof AiError) throw error; throw new AiError('invalid_input'); }
}
export function createWorker(fetcher: typeof fetch = fetch) {
  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const origin = request.headers.get('Origin');
      const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json', 'Vary': 'Origin',
        ...(origin === env.ALLOWED_ORIGIN ? { 'Access-Control-Allow-Origin': origin } : {}) };
      const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers });
      try {
        if (origin !== env.ALLOWED_ORIGIN || !origin?.startsWith('https://')) throw new AiError('unauthorized');
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } });
        if (env.AI_ENABLED !== 'true' || !env.OPENAI_API_KEY || !env.TURNSTILE_SECRET || !/^[a-f0-9]{64}$/.test(env.ACCESS_CODE_HASH ?? '') || (env.TOKEN_SECRET?.length ?? 0) < 32 || !env.TURNSTILE_HOSTNAME || !env.BUDGET) throw new AiError('unavailable');
        if (request.method !== 'POST' || !request.headers.get('Content-Type')?.startsWith('application/json')) throw new AiError('invalid_input');
        const path = new URL(request.url).pathname;
        if (!['/session', '/generate'].includes(path)) throw new AiError('invalid_input');
        const ip = request.headers.get('CF-Connecting-IP');
        if (!ip) throw new AiError('unavailable');
        const network = await hmac(env.TOKEN_SECRET, `${new Date().toISOString().slice(0, 10)}:${ip}`);
        const guard = env.BUDGET.get(env.BUDGET.idFromName('global'));
        const gate = async (data: object) => guard.fetch(new Request('https://guard.internal/', { method: 'POST', body: JSON.stringify(data) }));
        const rate = await gate({ action: 'rate', network: `${network}:${path === '/session' ? 'auth' : 'ai'}` });
        if (!rate.ok) throw new AiError(rate.status === 429 ? 'limit' : 'unavailable');
        const value = await jsonLimited(request, 18000);
        if (path === '/session') {
          const x = value as { code?: unknown; turnstileToken?: unknown } | null;
          if (!x || typeof x.code !== 'string' || x.code.length < 12 || x.code.length > 256 || typeof x.turnstileToken !== 'string' || !x.turnstileToken || x.turnstileToken.length > 2048) throw new AiError('unauthorized');
          const verification = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: x.turnstileToken }), signal: AbortSignal.timeout(8000), redirect: 'manual' });
          const result = await jsonLimited(verification, 16000) as { success?: boolean; hostname?: string; action?: string };
          if (!verification.ok || !result.success || result.hostname !== env.TURNSTILE_HOSTNAME || result.action !== 'gedragapp-login' || !equal(await hash(x.code), env.ACCESS_CODE_HASH)) throw new AiError('unauthorized');
          return reply({ token: await issueToken(env.TOKEN_SECRET, Date.now()), expiresIn: 3600 });
        }
        await checkToken(env.TOKEN_SECRET, request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '', Date.now());
        const input = validateInput(value);
        const messages = providerInput(input);
        const reservation = await gate({ action: 'reserve' });
        if (!reservation.ok) throw new AiError(reservation.status === 429 ? 'limit' : 'unavailable');
        const { lease } = await reservation.json() as { lease: string };
        let completed = false;
        const signal = AbortSignal.timeout(25000);
        try {
          const provider = async (route: string, data: object) => {
            const response = await fetcher(`https://api.openai.com/v1/responses${route}`, { method: 'POST', headers: { Authorization: `Bearer ${env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal, redirect: 'manual' });
            if (!response.ok) throw new AiError(response.status === 429 ? 'limit' : 'provider');
            return await jsonLimited(response, 64000) as Record<string, unknown>;
          };
          // Official count of the identical model+messages, including system/user overhead; fail closed.
          const count = await provider('/input_tokens', { model: MODEL, input: messages });
          if (!Number.isInteger(count.input_tokens) || (count.input_tokens as number) < 1) throw new AiError('provider');
          if ((count.input_tokens as number) > 2000) throw new AiError('invalid_input');
          const result = await provider('', { model: MODEL, input: messages, store: false, max_output_tokens: 1000, reasoning: { effort: 'none' }, service_tier: 'default' });
          completed = true;
          if (result.status !== 'completed' || !Array.isArray(result.output)) throw new AiError('provider');
          const text = (result.output as { type?: string; role?: string; content?: { type?: string; text?: string }[] }[])
            .filter(item => item.type === 'message' && item.role === 'assistant')
            .flatMap(item => item.content ?? []).filter(item => item.type === 'output_text').map(item => item.text ?? '').join(' ').replace(/\s+/gu, ' ').trim();
          if (!text || text.length > 6000 || /[<>]|^\s*[-*#]/u.test(text)) throw new AiError('provider');
          checkGeneratedContent(text, input);
          return reply({ text: completeParagraph(text, input) });
        } catch (error) {
          if (signal.aborted || (error instanceof Error && error.name === 'TimeoutError')) throw new AiError('timeout');
          throw error;
        } finally {
          // Unknown/aborted remote execution keeps its conservative lease until expiry.
          if (completed) await gate({ action: 'release', lease }).catch(() => undefined);
        }
      } catch (error) {
        const code = error instanceof AiError ? error.code : 'unavailable';
        return reply({ error: code }, codes[code]);
      }
    },
  };
}
export default createWorker();

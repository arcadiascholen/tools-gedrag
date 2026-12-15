import { AiError, type AiErrorCode, type AiRequest, type AiResult } from './ai-contract';

/** No key or automatic calls. Caller owns the token in transient React state. */
export function createAiClient(endpoint: string, fetcher: typeof fetch = fetch) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' && !(url.hostname === '127.0.0.1' || url.hostname === 'localhost')) throw new AiError('unavailable');
  async function post(path: string, body: unknown, token?: string, signal?: AbortSignal) {
    let response: Response;
    try {
      response = await fetcher(new URL(path, url), {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body), signal, cache: 'no-store', credentials: 'omit', redirect: 'error',
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new AiError('unavailable');
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const codes: AiErrorCode[] = ['invalid_input', 'unauthorized', 'unavailable', 'limit', 'timeout', 'provider'];
      throw new AiError(codes.includes(data?.error) ? data.error : 'unavailable');
    }
    return data;
  }
  return {
    async authorize(code: string, turnstileToken: string, signal?: AbortSignal): Promise<string> {
      const data = await post('/session', { code, turnstileToken }, undefined, signal);
      if (typeof data?.token !== 'string') throw new AiError('unavailable');
      return data.token;
    },
    async generate(input: AiRequest, token: string, signal?: AbortSignal): Promise<AiResult> {
      const data = await post('/generate', input, token, signal);
      if (typeof data?.text !== 'string' || !data.text.trim() || data.text.length > 6000) throw new AiError('provider');
      return { text: data.text };
    },
  };
}

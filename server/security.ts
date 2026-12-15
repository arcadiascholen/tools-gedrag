import { AiError } from '../src/ai-contract';

export async function hmac(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
export async function hash(value: string) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
export function equal(a: string, b: string) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}
export async function issueToken(secret: string, now: number) {
  const payload = `${Math.floor(now / 1000) + 3600}.${crypto.randomUUID()}`;
  return `${payload}.${await hmac(secret, payload)}`;
}
export async function checkToken(secret: string, token: string, now: number) {
  const parts = token.split('.');
  if (parts.length !== 3 || !/^\d{10}$/.test(parts[0]) || !/^[a-f0-9-]{36}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) throw new AiError('unauthorized');
  const expiry = Number(parts[0]);
  if (expiry <= now / 1000 || expiry > now / 1000 + 3600 || !equal(parts[2], await hmac(secret, `${parts[0]}.${parts[1]}`))) throw new AiError('unauthorized');
}

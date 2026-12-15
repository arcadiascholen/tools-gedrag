import { describe, expect, it, vi } from 'vitest';
import { createAiClient } from './ai-client';
import { generateComment } from './generator';
const input = { basisId: 'basis-respect', observationIds: [], example: '', growth: '', operation: 'generate' as const, tone: 'coachend' as const, length: 0 as const };
describe('asynchrone AI-adapter', () => {
  it('stuurt actuele inhoud en token zonder sleutel of opslag', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ text: 'Je luistert aandachtig.' })));
    const client = createAiClient('https://ai.example', fetcher);
    expect(await client.generate({ ...input, currentText: 'Eigen tekst.' }, 'temporary')).toEqual({ text: 'Je luistert aandachtig.' });
    const [url, options] = fetcher.mock.calls[0];
    expect(String(url)).toBe('https://ai.example/generate');
    expect(JSON.parse(options.body).currentText).toBe('Eigen tekst.');
    expect(options).toMatchObject({ cache: 'no-store', credentials: 'omit', headers: { Authorization: 'Bearer temporary' } });
  });
  it('houdt de lokale generator bruikbaar bij een storing en herhaalt niet', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('offline'));
    await expect(createAiClient('https://ai.example', fetcher).generate(input, 'token')).rejects.toMatchObject({ code: 'unavailable' });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(generateComment(input).text).toContain('Je gaat respectvol');
  });
  it('weigert ongeldige serveruitvoer en geeft limieten door', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ text: '' })).mockResolvedValueOnce(Response.json({ error: 'limit' }, { status: 429 }));
    const client = createAiClient('https://ai.example', fetcher);
    await expect(client.generate(input, 'token')).rejects.toMatchObject({ code: 'provider' });
    await expect(client.generate(input, 'token')).rejects.toMatchObject({ code: 'limit' });
  });
});

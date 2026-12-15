import { StrictMode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CommentSession } from './comment-session';
import { AiError } from './ai-contract';
import { useAiComment } from './use-ai-comment';

const key = (basisId = 'basis-respect') => JSON.stringify({ basisId, observationIds: [], example: '', growth: '' });
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
function deferred() { let resolve!: (value: { text: string }) => void; const promise = new Promise<{ text: string }>(yes => { resolve = yes; }); return { promise, resolve }; }
function setup(generate = vi.fn().mockResolvedValue({ text: 'AI-tekst.' })) {
  const session = new CommentSession({ generate });
  session.attach(); session.sync(key(), 'Lokale tekst.', true);
  return { session, generate };
}
describe('automatische AI-sessie', () => {
  it('begrensde wachttijd en tokenverval behouden de actuele tekst', async () => {
    vi.useFakeTimers();
    try {
      const { session, generate } = setup(vi.fn(() => new Promise(() => {})));
      session.authorize('token');
      await vi.advanceTimersByTimeAsync(30001);
      expect(session.snapshot()).toMatchObject({ text: 'Lokale tekst.', error: 'timeout' });
      expect(generate.mock.calls[0][2].aborted).toBe(true);
      await vi.advanceTimersByTimeAsync(3600_000);
      session.retry();
      expect(session.snapshot().authorized).toBe(false);
      expect(generate).toHaveBeenCalledTimes(1);
      session.detach();
    } finally { vi.useRealTimers(); }
  });
  it('start pas na toegang, eenmaal per inhoud en niet opnieuw bij heropenen', async () => {
    const { session, generate } = setup();
    await tick(); expect(generate).not.toHaveBeenCalled();
    session.authorize('temporary'); await tick();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(session.snapshot().text).toBe('AI-tekst.');
    session.sync(key(), 'Lokale tekst.', false); session.sync(key(), 'Lokale tekst.', true); await tick();
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it('dedupliceert StrictMode en kan toegang krijgen na openen van stap 4', async () => {
    const service = { generate: vi.fn().mockResolvedValue({ text: 'Eén aanvraag.' }) };
    const { result, unmount } = renderHook(() => useAiComment(key(), 'Lokaal.', true, service), { wrapper: StrictMode });
    await act(async () => { result.current.session.authorize('temporary'); await tick(); });
    expect(service.generate).toHaveBeenCalledTimes(1);
    expect(result.current.state.text).toBe('Eén aanvraag.');
    unmount();
  });
  it('genereert pas bij heropenen met nieuwe keuzes en bewaart de vorige AI-tekst voor herstel', async () => {
    const { session, generate } = setup(vi.fn().mockResolvedValueOnce({ text: 'Eerste AI.' }).mockResolvedValueOnce({ text: 'Tweede AI.' }));
    session.authorize('token'); await tick();
    session.sync(key('basis-inzet'), 'Andere lokale tekst.', false); await tick();
    expect(generate).toHaveBeenCalledTimes(1);
    session.sync(key('basis-inzet'), 'Andere lokale tekst.', true); await tick();
    expect(session.snapshot().text).toBe('Tweede AI.');
    session.restore(); await tick();
    expect(session.snapshot().text).toBe('Eerste AI.');
    expect(generate).toHaveBeenCalledTimes(2);
  });
  it('beschermt handmatige tekst en neemt een nieuw voorstel alleen expliciet over', async () => {
    const { session, generate } = setup(vi.fn().mockResolvedValueOnce({ text: 'Eerste AI.' }).mockResolvedValueOnce({ text: 'Nieuw AI-voorstel.' }));
    session.authorize('token'); await tick();
    session.edit('  Mijn tekst.\nTweede regel.  ');
    session.sync(key('basis-inzet'), 'Nieuwe lokale tekst.', false); session.sync(key('basis-inzet'), 'Nieuwe lokale tekst.', true); await tick();
    expect(generate).toHaveBeenCalledTimes(1);
    session.preview(); await tick();
    expect(session.snapshot().text).toBe('  Mijn tekst.\nTweede regel.  ');
    expect(generate.mock.calls[1][0]).toMatchObject({ operation: 'rewrite', currentText: '  Mijn tekst.\nTweede regel.  ' });
    session.accept(); expect(session.snapshot().text).toBe('Nieuw AI-voorstel.');
    session.restore(); await tick();
    expect(session.snapshot().text).toBe('  Mijn tekst.\nTweede regel.  ');
    expect(generate).toHaveBeenCalledTimes(2);
  });
  it('laat eigen tekst behouden zonder bij een volgende opening alsnog te herschrijven', async () => {
    const { session, generate } = setup(); session.authorize('token'); await tick();
    session.edit('Eigen tekst.'); session.sync(key('basis-inzet'), 'Nieuw.', true);
    session.keep(); session.sync(key('basis-inzet'), 'Nieuw.', false); session.sync(key('basis-inzet'), 'Nieuw.', true); await tick();
    expect(session.snapshot().text).toBe('Eigen tekst.');
    expect(generate).toHaveBeenCalledTimes(1);
  });
  it.each(['provider', 'timeout', 'limit'] as const)('herhaalt een %s-fout alleen op expliciet opnieuw proberen', async code => {
    const { session, generate } = setup(vi.fn().mockRejectedValueOnce(new AiError(code)).mockResolvedValueOnce({ text: 'Gelukt.' }));
    session.authorize('token'); await tick();
    expect(session.snapshot()).toMatchObject({ text: 'Lokale tekst.', error: code });
    session.sync(key(), 'Lokale tekst.', false); session.sync(key(), 'Lokale tekst.', true); await tick();
    expect(generate).toHaveBeenCalledTimes(1);
    session.retry(); session.retry(); await tick();
    expect(generate).toHaveBeenCalledTimes(2); expect(session.snapshot().text).toBe('Gelukt.');
  });
  it.each(['edit', 'back', 'reset', 'choices'] as const)('negeert een laat antwoord na %s', async action => {
    const pending = deferred();
    const { session, generate } = setup(vi.fn().mockReturnValue(pending.promise));
    session.authorize('token'); await tick();
    if (action === 'edit') session.edit('Eigen tekst tijdens laden.');
    if (action === 'back') session.sync(key(), 'Lokale tekst.', false);
    if (action === 'reset') session.reset();
    if (action === 'choices') session.sync(key('basis-inzet'), 'Ander lokaal.', false);
    const before = session.snapshot().text;
    pending.resolve({ text: 'Achterhaald antwoord.' }); await tick();
    expect(session.snapshot().text).toBe(before);
    expect(generate.mock.calls[0][2].aborted).toBe(true);
  });
  it('begint na een reset opnieuw zonder tekstversies of inhoudscache', async () => {
    const { session, generate } = setup(); session.authorize('token'); await tick(); session.edit('Oude leerling.');
    session.reset(); expect(session.snapshot()).toMatchObject({ text: '', previous: null });
    session.sync(key(), 'Lokale tekst.', true); await tick();
    expect(generate).toHaveBeenCalledTimes(2); expect(session.snapshot().text).not.toContain('Oude leerling');
  });
  it('verliest het toegangstoken bij een geweigerde sessie en kan expliciet opnieuw toegang krijgen', async () => {
    const { session, generate } = setup(vi.fn().mockRejectedValueOnce(new AiError('unauthorized')).mockResolvedValueOnce({ text: 'Nieuwe toegang.' }));
    session.authorize('old'); await tick(); expect(session.snapshot().authorized).toBe(false);
    session.authorize('new'); await tick(); expect(generate).toHaveBeenCalledTimes(2);
  });
  it('noemt een lokaal vervangend voorstel geen AI en genereert na latere toegang wel automatisch', async () => {
    const { session, generate } = setup();
    session.edit('Mijn tekst.'); session.sync(key('basis-inzet'), 'Lokaal nieuw.', true);
    session.preview(); session.accept();
    expect(session.snapshot()).toMatchObject({ text: 'Lokaal nieuw.', source: 'local' });
    session.authorize('token'); await tick();
    expect(generate).toHaveBeenCalledTimes(1); expect(session.snapshot().source).toBe('ai');
  });
});

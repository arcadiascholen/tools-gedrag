import { useEffect, useRef, useState } from 'react';
import { AiError } from './ai-contract';
import { aiClient, AI_SITEKEY } from './use-ai-comment';

interface Turnstile {
  render(element: HTMLElement, options: { sitekey: string; action: string; size: string; callback(token: string): void; 'error-callback'(): void; 'expired-callback'(): void }): string;
  remove(id: string): void;
  reset(id: string): void;
}
declare global { interface Window { turnstile?: Turnstile } }
let loading: Promise<Turnstile> | undefined;
function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      const timer = setTimeout(() => { script.remove(); loading = undefined; reject(new Error('timeout')); }, 15000);
      script.onload = () => { clearTimeout(timer); if (window.turnstile) resolve(window.turnstile); else { loading = undefined; reject(new Error('unavailable')); } };
      script.onerror = () => { clearTimeout(timer); script.remove(); loading = undefined; reject(new Error('unavailable')); };
      document.head.append(script);
    });
  }
  return loading;
}

export function AiAccess({ onAuthorized }: { onAuthorized(token: string): void }) {
  const [code, setCode] = useState('');
  const [verification, setVerification] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: Turnstile; id: string } | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(() => {
    let active = true;
    loadTurnstile().then(api => {
      if (!active || !container.current) return;
      const id = api.render(container.current, { sitekey: AI_SITEKEY, action: 'gedragapp-login', size: 'flexible',
        callback: token => { if (active) { setVerification(token); setError(''); } },
        'expired-callback': () => { if (active) setVerification(''); },
        'error-callback': () => { if (active) { setVerification(''); setError('De botcontrole lukt niet. Je kunt het lokale voorstel gebruiken of de controle opnieuw laden.'); } },
      });
      widget.current = { api, id };
    }).catch(() => { if (active) setError('De botcontrole kon niet laden. Je kunt het lokale voorstel blijven gebruiken.'); });
    return () => { active = false; if (widget.current) { widget.current.api.remove(widget.current.id); widget.current = null; } };
  }, [reload]);
  useEffect(() => () => request.current?.abort(), []);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !verification || !code.trim()) return;
    const abort = new AbortController(); request.current = abort;
    setBusy(true); setError('');
    try {
      const token = await aiClient.authorize(code, verification, abort.signal);
      if (!abort.signal.aborted) { setCode(''); onAuthorized(token); }
    } catch (reason) {
      if (!abort.signal.aborted) {
        setError(reason instanceof AiError && reason.code === 'unauthorized' ? 'De proefcode of botcontrole is niet geldig. Controleer je code en probeer opnieuw.' : 'AI-toegang is nu niet beschikbaar. Je lokale tekst blijft behouden.');
        setVerification('');
        if (widget.current) widget.current.api.reset(widget.current.id);
      }
    } finally { if (!abort.signal.aborted) setBusy(false); }
  }
  return <section className="ai-access" aria-labelledby="ai-access-title">
    <h3 id="ai-access-title">AI voor de proefgroep</h3>
    <p>Vul je proefcode in voor automatische AI-tekst. Zonder code kun je het lokale voorstel hieronder bewerken en kopiëren.</p>
    <form onSubmit={submit}>
      <label htmlFor="ai-code">Proefcode</label>
      <input id="ai-code" type="password" autoComplete="off" value={code} onChange={event => setCode(event.target.value)} disabled={busy} />
      <div ref={container} className="turnstile-widget" aria-label="Botcontrole" />
      <button type="submit" disabled={busy || !verification || !code.trim()}>{busy ? 'Toegang controleren…' : 'AI-toegang openen'}</button>
    </form>
    <p role="status">{error}</p>
    {error && <button type="button" disabled={busy} onClick={() => { setError(''); setVerification(''); setReload(value => value + 1); }}>Botcontrole opnieuw laden</button>}
  </section>;
}

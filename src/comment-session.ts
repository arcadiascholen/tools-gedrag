import { AiError, type AiErrorCode, type AiRequest } from './ai-contract';

export interface AiService { generate(input: AiRequest, token: string, signal?: AbortSignal): Promise<{ text: string }> }
type Failure = AiErrorCode | 'interrupted';
type Version = { text: string; signature: string; source: 'local' | 'ai' | 'manual' };
export interface CommentState {
  text: string; source: Version['source']; manual: boolean; reviewed: string;
  authorized: boolean; status: 'idle' | 'loading' | 'ready' | 'error'; error: Failure | null;
  previous: Version | null; proposal: string | null; proposalLoading: boolean;
}
type Entry = { status: 'pending' | 'done' | 'failed'; text?: string; error?: Failure; source?: 'local' | 'ai' };

/** One page owns this store. No module cache, persistent storage, or automatic retries. */
export class CommentSession {
  private state: CommentState = { text: '', source: 'local', manual: false, reviewed: '', authorized: false, status: 'idle', error: null, previous: null, proposal: null, proposalLoading: false };
  private listeners = new Set<() => void>();
  private context = { signature: '', local: '', visible: false };
  private entries = new Map<string, Entry>();
  private token = '';
  private expires = 0;
  private active?: { id: number; key: string; abort: AbortController };
  private serial = 0;
  private scheduled = false;
  private mounted = false;
  private proposalSource: 'local' | 'ai' = 'local';
  constructor(private service: AiService) {}
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  snapshot = () => this.state;
  private publish(change: Partial<CommentState>) { this.state = { ...this.state, ...change }; this.listeners.forEach(fn => fn()); }
  attach() { this.mounted = true; this.schedule(); }
  detach() { this.mounted = false; this.cancel(); }
  sync(signature: string, local: string, visible: boolean) {
    const changed = signature !== this.context.signature;
    if (changed || !visible) this.cancel();
    this.context = { signature, local, visible };
    if (changed) {
      const cached = this.entries.get(signature);
      const change: Partial<CommentState> = { proposal: null, proposalLoading: false, error: cached?.error ?? null, status: cached?.status === 'failed' ? 'error' : 'idle' };
      if (!this.state.manual && cached?.status === 'done') Object.assign(change, { text: cached.text!, source: cached.source ?? 'ai', reviewed: signature, status: 'ready' });
      else if (!this.state.manual && this.state.source === 'local') Object.assign(change, { text: local, reviewed: signature });
      this.publish(change);
    }
    this.schedule();
  }
  private schedule() {
    if (this.scheduled) return;
    this.scheduled = true;
    // StrictMode's setup/cleanup/setup completes before this request can start.
    queueMicrotask(() => {
      this.scheduled = false;
      if (!this.mounted || !this.context.visible || this.state.manual || this.active || this.entries.has(this.context.signature)) return;
      if (!this.token || this.expires <= Date.now()) {
        if (this.state.authorized) this.expire();
        return;
      }
      void this.run(false);
    });
  }
  authorize(token: string) {
    this.token = token; this.expires = Date.now() + 3600_000;
    if (this.entries.get(this.context.signature)?.error === 'unauthorized') this.entries.delete(this.context.signature);
    if (!this.state.manual && this.entries.get(this.context.signature)?.source === 'local') this.entries.delete(this.context.signature);
    this.publish({ authorized: true }); this.schedule();
  }
  expire() { this.token = ''; this.expires = 0; this.cancel(); this.publish({ authorized: false }); }
  private cancel() {
    if (!this.active) return;
    const { key, abort } = this.active;
    this.active = undefined; this.serial++; abort.abort();
    if (this.entries.get(key)?.status === 'pending') this.entries.set(key, { status: 'failed', error: 'interrupted' });
    this.publish({ status: 'error', error: 'interrupted', proposalLoading: false });
  }
  edit(text: string) {
    this.cancel();
    this.publish({ text, source: 'manual', manual: true, reviewed: this.state.manual ? this.state.reviewed : this.context.signature, status: 'ready', error: null, proposal: null });
  }
  keep() { this.cancel(); this.publish({ reviewed: this.context.signature, manual: true, proposal: null, error: null, status: 'ready' }); }
  useLocal() {
    this.cancel();
    const previous = this.version();
    this.entries.set(this.context.signature, { status: 'failed' });
    this.publish({ text: this.context.local, source: 'local', reviewed: this.context.signature, manual: true, previous, proposal: null, status: 'ready', error: null });
  }
  private version(): Version { return { text: this.state.text, signature: this.state.reviewed, source: this.state.source }; }
  restore() {
    const previous = this.state.previous;
    if (!previous) return;
    this.cancel();
    this.publish({ text: previous.text, source: previous.source, reviewed: previous.signature, manual: true, previous: null, proposal: null, error: null, status: 'ready' });
  }
  accept() {
    if (this.state.proposal === null) return;
    const previous = this.version();
    const text = this.state.proposal;
    this.entries.set(this.context.signature, { status: 'done', text, source: this.proposalSource });
    this.publish({ text, source: this.proposalSource, manual: false, reviewed: this.context.signature, previous, proposal: null, status: 'ready', error: null });
  }
  preview() {
    if (this.active) return;
    if (!this.token || this.expires <= Date.now()) { this.proposalSource = 'local'; this.publish({ proposal: this.context.local }); return; }
    void this.run(true);
  }
  retry() {
    if (this.active || !this.context.visible) return;
    if (!this.token || this.expires <= Date.now()) { this.expire(); return; }
    void this.run(this.state.manual);
  }
  reset() {
    this.cancel(); this.entries.clear();
    this.context = { signature: '', local: '', visible: false };
    this.publish({ text: '', source: 'local', manual: false, reviewed: '', status: 'idle', error: null, previous: null, proposal: null, proposalLoading: false });
  }
  private async run(preview: boolean) {
    const key = this.context.signature;
    if (!key || !this.mounted || !this.context.visible) return;
    const before = this.version();
    const input = JSON.parse(key) as AiRequest;
    const rewrite = preview || this.state.manual;
    const request: AiRequest = { ...input, operation: rewrite ? 'rewrite' : 'generate', ...(rewrite ? { currentText: before.text } : {}), tone: 'coachend', length: 0 };
    const abort = new AbortController();
    const id = ++this.serial;
    this.active = { id, key, abort };
    if (!preview) this.entries.set(key, { status: 'pending' });
    this.publish({ status: 'loading', error: null, proposal: null, proposalLoading: preview });
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const deadline = new Promise<never>((_, reject) => {
        timer = setTimeout(() => { reject(new AiError('timeout')); abort.abort(); }, 30000);
      });
      const result = await Promise.race([this.service.generate(request, this.token, abort.signal), deadline]);
      if (this.active?.id !== id || !this.mounted || !this.context.visible || this.context.signature !== key) return;
      this.active = undefined;
      if (preview) { this.proposalSource = 'ai'; this.publish({ proposal: result.text, status: 'ready', proposalLoading: false }); }
      else {
        this.entries.set(key, { status: 'done', text: result.text, source: 'ai' });
        this.publish({ text: result.text, source: 'ai', manual: false, reviewed: key, previous: before, status: 'ready', error: null });
      }
    } catch (error) {
      if (this.active?.id !== id) return;
      this.active = undefined;
      const code: Failure = error instanceof AiError ? error.code : abort.signal.aborted ? 'interrupted' : 'unavailable';
      if (!preview) this.entries.set(key, { status: 'failed', error: code });
      if (code === 'unauthorized') { this.token = ''; this.expires = 0; }
      this.publish({ status: 'error', error: code, proposalLoading: false, ...(code === 'unauthorized' ? { authorized: false } : {}) });
    } finally { clearTimeout(timer); }
  }
}

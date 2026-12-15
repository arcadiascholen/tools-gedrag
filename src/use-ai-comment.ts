import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createAiClient } from './ai-client';
import { CommentSession, type AiService } from './comment-session';

export const AI_ENDPOINT = 'https://gedragapp-ai.gedragapp.workers.dev';
export const AI_SITEKEY = '0x4AAAAAAGwfb_GpE9zMXcrZ';
export const aiClient = createAiClient(AI_ENDPOINT);

export function useAiComment(signature: string, localText: string, visible: boolean, service: AiService = aiClient) {
  const [session] = useState(() => new CommentSession(service));
  const state = useSyncExternalStore(session.subscribe, session.snapshot);
  useLayoutEffect(() => session.sync(signature, localText, visible), [session, signature, localText, visible]);
  useEffect(() => { session.attach(); return () => session.detach(); }, [session]);
  useEffect(() => {
    if (!state.authorized) return;
    const timer = setTimeout(() => session.expire(), 3600_000);
    return () => clearTimeout(timer);
  }, [session, state.authorized]);
  return { session, state, stale: (state.manual || state.source === 'ai') && state.reviewed !== signature };
}

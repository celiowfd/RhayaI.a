import {
  createSession,
  setVoiceConsent,
  transitionSession,
  type SessionRecord,
  type SessionState
} from './sessions.js';

/** Create an isolated in-memory M3 session store enforcing subject ownership. */
export function createSessionStore() {
  const sessions = new Map<string, SessionRecord>();

  function openSession(id: string, subject: string): SessionRecord {
    if (sessions.has(id)) throw new Error('session_already_exists');
    const session = createSession({ sessionId: id, subject });
    sessions.set(id, session);
    return session;
  }

  function readSession(id: string, subject?: string): SessionRecord | null {
    const current = sessions.get(id);
    if (!current) return null;
    if (subject !== undefined && current.subject !== subject) return null;
    return current;
  }

  function changeSession(id: string, subject: string, nextState: SessionState): SessionRecord | null {
    const current = sessions.get(id);
    if (!current || current.subject !== subject) return null;
    const next = transitionSession(current, nextState);
    sessions.set(id, next);
    return next;
  }

  function consentSessionVoice(id: string, subject: string, enabled: boolean): SessionRecord | null {
    const current = sessions.get(id);
    if (!current || current.subject !== subject) return null;
    const next = setVoiceConsent(current, enabled);
    sessions.set(id, next);
    return next;
  }

  return { openSession, readSession, changeSession, consentSessionVoice };
}

const defaultStore = createSessionStore();

export const openSession = defaultStore.openSession;
export const readSession = defaultStore.readSession;
export const changeSession = defaultStore.changeSession;
export const consentSessionVoice = defaultStore.consentSessionVoice;

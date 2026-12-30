import {
  createSession,
  expireSession,
  setVoiceConsent,
  transitionSession,
  type SessionRecord,
  type SessionState
} from './sessions.js';

/** Create an isolated in-memory M3 session store enforcing subject ownership. */
export function createSessionStore() {
  const sessions = new Map<string, SessionRecord>();

  /** Return the stored session, moving it to EXPIRED first when its TTL has passed. */
  function current(id: string): SessionRecord | undefined {
    const session = sessions.get(id);
    if (!session || session.state === 'ENDED' || session.state === 'EXPIRED') return session;
    if (Date.parse(session.expires_at) > Date.now()) return session;
    const expired = expireSession(session, Date.now());
    sessions.set(id, expired);
    return expired;
  }

  function openSession(id: string, subject: string): SessionRecord {
    if (sessions.has(id)) throw new Error('session_already_exists');
    const session = createSession({ sessionId: id, subject });
    sessions.set(id, session);
    return session;
  }

  function readSession(id: string, subject?: string): SessionRecord | null {
    const session = current(id);
    if (!session) return null;
    if (subject !== undefined && session.subject !== subject) return null;
    return session;
  }

  function changeSession(id: string, subject: string, nextState: SessionState): SessionRecord | null {
    const session = current(id);
    if (!session || session.subject !== subject) return null;
    const next = transitionSession(session, nextState);
    sessions.set(id, next);
    return next;
  }

  function consentSessionVoice(id: string, subject: string, enabled: boolean): SessionRecord | null {
    const session = current(id);
    if (!session || session.subject !== subject) return null;
    const next = setVoiceConsent(session, enabled);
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

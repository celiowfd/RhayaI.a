import { createSession, setVoiceConsent, transitionSession } from './sessions.mjs';

/** Create an isolated in-memory M3 session store enforcing subject ownership. */
export function createSessionStore() {
  const sessions = new Map();

  function openSession(id, subject) {
    if (sessions.has(id)) throw new Error('session_already_exists');
    const session = createSession({ sessionId: id, subject });
    sessions.set(id, session);
    return session;
  }

  function readSession(id, subject) {
    const current = sessions.get(id);
    if (!current) return null;
    if (subject !== undefined && current.subject !== subject) return null;
    return current;
  }

  function changeSession(id, subject, nextState) {
    const current = sessions.get(id);
    if (!current || current.subject !== subject) return null;
    const next = transitionSession(current, nextState);
    sessions.set(id, next);
    return next;
  }

  function consentSessionVoice(id, subject, enabled) {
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

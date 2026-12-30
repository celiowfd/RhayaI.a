const transitions = {
  CREATED: new Set(['ACTIVE', 'ENDED']),
  ACTIVE: new Set(['PAUSED', 'ENDED']),
  PAUSED: new Set(['ACTIVE', 'ENDED']),
  ENDED: new Set(),
  EXPIRED: new Set()
};

export function createSession({ sessionId, subject, locale = 'pt-BR', ttlMs = 30 * 60 * 1000, now = Date.now() }) {
  return { session_id: sessionId, subject, locale, state: 'CREATED', consent: { voice: false }, created_at: new Date(now).toISOString(), expires_at: new Date(now + ttlMs).toISOString() };
}

export function transitionSession(session, nextState) {
  if (Date.parse(session.expires_at) <= Date.now() && session.state !== 'ENDED' && session.state !== 'EXPIRED') throw new Error('expired_session');
  if (!transitions[session.state]?.has(nextState)) throw new Error(`invalid_session_transition:${session.state}->${nextState}`);
  return { ...session, state: nextState, updated_at: new Date().toISOString() };
}

export function setVoiceConsent(session, enabled) {
  if (session.state === 'ENDED') throw new Error('ended_session');
  if (Date.parse(session.expires_at) <= Date.now()) throw new Error('expired_session');
  return { ...session, consent: { ...session.consent, voice: Boolean(enabled) }, updated_at: new Date().toISOString() };
}

export function expireSession(session, now = Date.now()) {
  if (Date.parse(session.expires_at) > now) throw new Error('session_not_expired');
  return { ...session, state: 'EXPIRED', consent: { ...session.consent, voice: false }, updated_at: new Date(now).toISOString() };
}

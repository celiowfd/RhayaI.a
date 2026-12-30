export type SessionState = 'CREATED' | 'ACTIVE' | 'PAUSED' | 'ENDED' | 'EXPIRED';

export interface SessionRecord {
  session_id: string;
  subject: string;
  locale: string;
  state: SessionState;
  consent: { voice: boolean };
  created_at: string;
  expires_at: string;
  updated_at?: string;
}

const transitions: Record<SessionState, Set<SessionState>> = {
  CREATED: new Set(['ACTIVE', 'ENDED']),
  ACTIVE: new Set(['PAUSED', 'ENDED']),
  PAUSED: new Set(['ACTIVE', 'ENDED']),
  ENDED: new Set(),
  EXPIRED: new Set()
};

export function createSession({
  sessionId,
  subject,
  locale = 'pt-BR',
  ttlMs = 30 * 60 * 1000,
  now = Date.now()
}: {
  sessionId: string;
  subject: string;
  locale?: string;
  ttlMs?: number;
  now?: number;
}): SessionRecord {
  return {
    session_id: sessionId,
    subject,
    locale,
    state: 'CREATED',
    consent: { voice: false },
    created_at: new Date(now).toISOString(),
    expires_at: new Date(now + ttlMs).toISOString()
  };
}

export function transitionSession(session: SessionRecord, nextState: SessionState): SessionRecord {
  if (Date.parse(session.expires_at) <= Date.now() && session.state !== 'ENDED' && session.state !== 'EXPIRED') {
    throw new Error('expired_session');
  }
  if (!transitions[session.state]?.has(nextState)) {
    throw new Error(`invalid_session_transition:${session.state}->${nextState}`);
  }
  return { ...session, state: nextState, updated_at: new Date().toISOString() };
}

export function setVoiceConsent(session: SessionRecord, enabled: boolean): SessionRecord {
  if (session.state === 'ENDED') throw new Error('ended_session');
  if (Date.parse(session.expires_at) <= Date.now()) throw new Error('expired_session');
  return {
    ...session,
    consent: { ...session.consent, voice: Boolean(enabled) },
    updated_at: new Date().toISOString()
  };
}

export function expireSession(session: SessionRecord, now = Date.now()): SessionRecord {
  if (Date.parse(session.expires_at) > now) throw new Error('session_not_expired');
  return {
    ...session,
    state: 'EXPIRED',
    consent: { ...session.consent, voice: false },
    updated_at: new Date(now).toISOString()
  };
}

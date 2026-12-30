import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession, expireSession, setVoiceConsent, transitionSession } from '../src/sessions.js';
import { MockAsrAdapter, MockTtsAdapter } from '../src/voice.js';

test('session lifecycle supports active, pause, resume and end', () => {
  let session = createSession({ sessionId: 's1', subject: 'local-user' });
  session = transitionSession(session, 'ACTIVE');
  session = setVoiceConsent(session, true);
  session = transitionSession(session, 'PAUSED');
  session = transitionSession(session, 'ACTIVE');
  session = transitionSession(session, 'ENDED');
  assert.equal(session.state, 'ENDED');
  assert.equal(session.consent.voice, true);
});

test('session rejects invalid transitions and consent changes after end', () => {
  const session = transitionSession(createSession({ sessionId: 's2', subject: 'local-user' }), 'ENDED');
  assert.throws(() => transitionSession(session, 'ACTIVE'), /invalid_session_transition/);
  assert.throws(() => setVoiceConsent(session, true), /ended_session/);
});

test('mock voice adapters are pt-BR and never capture or generate audio', () => {
  const asr = new MockAsrAdapter().transcribe({ type: 'mock-audio', text: 'olá' });
  const tts = new MockTtsAdapter().synthesize('Olá, RHAYA');
  assert.deepEqual(asr, { locale: 'pt-BR', text: 'olá', provider: 'mock-asr-pt-br', captured: false });
  assert.equal(tts.locale, 'pt-BR');
  assert.equal(tts.audio, null);
  assert.equal(tts.generated, false);
});

test('session expiration disables voice consent', () => {
  const session = createSession({ sessionId: 's-expire', subject: 'local-user', ttlMs: 10, now: 1000 });
  const expired = expireSession(session, 1011);
  assert.equal(expired.state, 'EXPIRED');
  assert.equal(expired.consent.voice, false);
});

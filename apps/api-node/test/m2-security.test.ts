import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';
import { startFastApiSharkia } from './sharkia-fixture.js';

test('Node API integrates with FastAPI SHARKIA mock CARCHA and enforces M2 security controls', async (t) => {
  const sharkia = await startFastApiSharkia(import.meta.url, {
    SHARKIA_INTERNAL_TOKEN: 'internal-test-secret'
  });
  t.after(() => sharkia.proc.kill());

  const app = createAppServer({
    sharkiaUrl: `${sharkia.url}/internal/orchestrate`,
    sharkiaInternalToken: 'internal-test-secret',
    rateLimitMax: 20,
    identities: {
      'user-a-token': {
        subject: 'user-a',
        workspace: 'ws-a',
        capabilities: ['assist:mock', 'tasks:read', 'tasks:cancel', 'sessions:manage', 'voice:mock']
      },
      'user-b-token': {
        subject: 'user-b',
        workspace: 'ws-b',
        capabilities: ['assist:mock', 'tasks:read', 'tasks:cancel', 'sessions:manage', 'voice:mock']
      },
      'limited-token': {
        subject: 'user-limited',
        workspace: 'ws-a',
        capabilities: ['tasks:read']
      }
    }
  });

  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    app.closeAllConnections?.();
    await new Promise<void>((resolve) => app.close(() => resolve()));
  });
  const addr = app.address();
  if (!addr || typeof addr === 'string') throw new Error('invalid_address');
  const base = `http://127.0.0.1:${addr.port}`;

  const assistRes = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Planejar dia' })
  });
  assert.equal(assistRes.status, 200);
  const assistData = (await assistRes.json()) as {
    agent: string;
    orchestrator: string;
    result: { status: string; provider: string };
  };
  assert.equal(assistData.agent, 'CARCHA');
  assert.equal(assistData.orchestrator, 'SHARKIA');
  assert.equal(assistData.result.status, 'mock');
  assert.equal(assistData.result.provider, 'mock-carcha');

  const replay = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Planejar dia' })
  });
  assert.equal(replay.status, 200);
  assert.equal(((await replay.json()) as { idempotent: boolean }).idempotent, true);

  const conflict = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Outro texto' })
  });
  assert.equal(conflict.status, 409);

  const foreignTask = await fetch(`${base}/v1/tasks/req-carcha-1`, {
    headers: { 'x-rhaya-dev-token': 'user-b-token' }
  });
  assert.equal(foreignTask.status, 404);

  await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ session_id: 'sess-idor' })
  });
  const foreignSession = await fetch(`${base}/v1/sessions/sess-idor`, {
    headers: { 'x-rhaya-dev-token': 'user-b-token' }
  });
  assert.equal(foreignSession.status, 404);

  const forbiddenAssist = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'limited-token' },
    body: JSON.stringify({ request_id: 'req-lim', message: 'oi' })
  });
  assert.equal(forbiddenAssist.status, 403);

  const badJsonSession = await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: '{broken-json'
  });
  assert.equal(badJsonSession.status, 400);

  const localPreflight = await fetch(`${base}/v1/assist`, {
    method: 'OPTIONS',
    headers: { origin: 'http://127.0.0.1:5173', 'access-control-request-method': 'POST' }
  });
  assert.equal(localPreflight.status, 204);
  assert.equal(localPreflight.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');

  const evilPreflight = await fetch(`${base}/v1/assist`, {
    method: 'OPTIONS',
    headers: { origin: 'https://evil.example', 'access-control-request-method': 'POST' }
  });
  assert.equal(evilPreflight.status, 403);
  assert.equal(evilPreflight.headers.get('access-control-allow-origin'), null);

  const voiceBlocked = await fetch(`${base}/v1/voice/asr`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ session_id: 'sess-idor', type: 'mock-audio', text: 'oi' })
  });
  assert.equal(voiceBlocked.status, 409);

  await fetch(`${base}/v1/sessions/sess-idor/transition`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ state: 'ACTIVE' })
  });

  const voiceNoConsent = await fetch(`${base}/v1/voice/asr`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ session_id: 'sess-idor', type: 'mock-audio', text: 'oi' })
  });
  assert.equal(voiceNoConsent.status, 403);

  const ttsNoConsent = await fetch(`${base}/v1/voice/tts`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ session_id: 'sess-idor', text: 'Olá' })
  });
  assert.equal(ttsNoConsent.status, 403);

  const dupSession = await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ session_id: 'sess-idor' })
  });
  assert.equal(dupSession.status, 409);

  const wrongContentType = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain', 'x-rhaya-dev-token': 'user-a-token' },
    body: 'raw'
  });
  assert.equal(wrongContentType.status, 415);

  const badId = await fetch(`${base}/v1/tasks/invalid!id`, {
    headers: { 'x-rhaya-dev-token': 'user-a-token' }
  });
  assert.equal(badId.status, 400);

  const foreignCancel = await fetch(`${base}/v1/tasks/req-carcha-1/cancel`, {
    method: 'POST',
    headers: { 'x-rhaya-dev-token': 'user-b-token' }
  });
  assert.equal(foreignCancel.status, 409);
});

test('Node API returns safe 503 when SHARKIA is unreachable and enforces rate limit', async (t) => {
  const app = createAppServer({
    sharkiaUrl: 'http://127.0.0.1:1/internal/orchestrate',
    sharkiaTimeoutMs: 300,
    rateLimitMax: 2
  });
  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    app.closeAllConnections?.();
    await new Promise<void>((resolve) => app.close(() => resolve()));
  });
  const addr = app.address();
  if (!addr || typeof addr === 'string') throw new Error('invalid_address');
  const base = `http://127.0.0.1:${addr.port}`;
  const headers = { 'content-type': 'application/json', 'x-rhaya-dev-token': 'rhaya-local-dev' };

  const first = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ request_id: 'fail-1', message: 'oi' })
  });
  assert.equal(first.status, 503);
  const firstBody = (await first.json()) as { error: string };
  assert.equal(firstBody.error, 'sharkia_unavailable');

  const second = await fetch(`${base}/v1/tasks/fail-1`, {
    headers: { 'x-rhaya-dev-token': 'rhaya-local-dev' }
  });
  assert.equal(second.status, 200);
  const secondBody = (await second.json()) as { status: string };
  assert.equal(secondBody.status, 'FAILED');

  const limited = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ request_id: 'fail-2', message: 'oi' })
  });
  assert.equal(limited.status, 429);
});

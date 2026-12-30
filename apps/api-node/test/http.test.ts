import test from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import { createAppServer } from '../src/server.js';
import { startFastApiSharkia, type RunningSharkia } from './sharkia-fixture.js';

let app: Server;
let base: string;
let sharkia: RunningSharkia;

test.before(async () => {
  sharkia = await startFastApiSharkia(import.meta.url);
  app = createAppServer({ sharkiaUrl: `${sharkia.url}/internal/orchestrate` });
  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  const address = app.address();
  if (!address || typeof address === 'string') throw new Error('invalid_address');
  base = `http://127.0.0.1:${address.port}`;
});

test.after(async () => {
  app?.closeAllConnections?.();
  if (app) await new Promise<void>((resolve) => app.close(() => resolve()));
  sharkia?.proc.kill();
});

test('HTTP flow enforces identity and returns an auditable task', async () => {
  const unauthorized = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ request_id: 'http-no', message: 'x' })
  });
  assert.equal(unauthorized.status, 401);

  const created = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'rhaya-local-dev' },
    body: JSON.stringify({ request_id: 'http-yes', message: 'x' })
  });
  assert.equal(created.status, 200);
  const createdBody = (await created.json()) as { orchestrator: string; agent: string };
  assert.equal(createdBody.orchestrator, 'SHARKIA');
  assert.equal(createdBody.agent, 'CARCHA');

  const task = await fetch(`${base}/v1/tasks/http-yes`, {
    headers: { 'x-rhaya-dev-token': 'rhaya-local-dev' }
  });
  const body = (await task.json()) as { audit: { capability: string } };
  assert.equal(task.status, 200);
  assert.equal(body.audit.capability, 'assist:mock');
  assert.match(task.headers.get('x-correlation-id') ?? '', /^[a-f0-9-]{36}$/);
});

test('rejects cancellation after completion', async () => {
  const response = await fetch(`${base}/v1/tasks/http-yes/cancel`, {
    method: 'POST',
    headers: { 'x-rhaya-dev-token': 'rhaya-local-dev' }
  });
  assert.equal(response.status, 409);
});

test('creates a session and uses mock voice without audio hardware', async () => {
  const headers = { 'content-type': 'application/json', 'x-rhaya-dev-token': 'rhaya-local-dev' };
  const created = await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ session_id: 'session-m3' })
  });
  assert.equal(created.status, 201);

  const active = await fetch(`${base}/v1/sessions/session-m3/transition`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ state: 'ACTIVE' })
  });
  assert.equal(active.status, 200);

  const consented = await fetch(`${base}/v1/sessions/session-m3/voice-consent`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ enabled: true })
  });
  assert.equal(consented.status, 200);

  const asr = await fetch(`${base}/v1/voice/asr`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ session_id: 'session-m3', type: 'mock-audio', text: 'olá' })
  });
  assert.equal(asr.status, 200);
  const asrBody = (await asr.json()) as { captured: boolean };
  assert.equal(asrBody.captured, false);
});

test('voice consent can be revoked and is blocked after session end', async () => {
  const headers = { 'content-type': 'application/json', 'x-rhaya-dev-token': 'rhaya-local-dev' };
  await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ session_id: 'session-consent' })
  });
  const granted = await fetch(`${base}/v1/sessions/session-consent/voice-consent`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ enabled: true })
  });
  const grantedBody = (await granted.json()) as { consent: { voice: boolean } };
  assert.equal(grantedBody.consent.voice, true);

  const ended = await fetch(`${base}/v1/sessions/session-consent/transition`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ state: 'ENDED' })
  });
  assert.equal(ended.status, 200);

  const revoked = await fetch(`${base}/v1/sessions/session-consent/voice-consent`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ enabled: false })
  });
  assert.equal(revoked.status, 409);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer } from '../src/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharkiaPath = path.resolve(__dirname, '../../../services/sharkia/app.py');

let app;
let base;
let sharkiaProc;

test.before(async () => {
  const sharkia = await new Promise((resolve, reject) => {
    const proc = spawn('python', [sharkiaPath], {
      env: { ...process.env, PORT: '0' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`SHARKIA timeout: ${output}`));
    }, 5000);
    proc.stdout.on('data', (chunk) => {
      output += chunk.toString('utf8');
      const match = output.match(/SHARKIA_LISTENING=(http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, url: match[1] });
      }
    });
    proc.stderr.on('data', (chunk) => {
      output += chunk.toString('utf8');
    });
  });

  sharkiaProc = sharkia.proc;
  app = createAppServer({ sharkiaUrl: `${sharkia.url}/internal/orchestrate` });
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${app.address().port}`;
});

test.after(async () => {
  app?.closeAllConnections?.();
  if (app) await new Promise((resolve) => app.close(resolve));
  sharkiaProc?.kill();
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
  const createdBody = await created.json();
  assert.equal(createdBody.orchestrator, 'SHARKIA');
  assert.equal(createdBody.agent, 'CARCHA');

  const task = await fetch(`${base}/v1/tasks/http-yes`, {
    headers: { 'x-rhaya-dev-token': 'rhaya-local-dev' }
  });
  const body = await task.json();
  assert.equal(task.status, 200);
  assert.equal(body.audit.capability, 'assist:mock');
  assert.match(task.headers.get('x-correlation-id'), /^[a-f0-9-]{36}$/);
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
  assert.equal((await asr.json()).captured, false);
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
  assert.equal((await granted.json()).consent.voice, true);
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

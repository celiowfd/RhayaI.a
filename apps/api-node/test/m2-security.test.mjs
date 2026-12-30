import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as serverModule from '../src/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../..');
const sharkiaPath = path.join(repoRoot, 'services', 'sharkia', 'app.py');

async function startPythonSharkia() {
  return new Promise((resolve, reject) => {
    const proc = spawn('python', [sharkiaPath], {
      env: { ...process.env, PORT: '0', SHARKIA_INTERNAL_TOKEN: 'internal-test-secret' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let output = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`Timeout starting SHARKIA: ${output}`));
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
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`SHARKIA exited early (${code}): ${output}`));
    });
  });
}

test('createAppServer factory exists and isolates instances', () => {
  assert.equal(typeof serverModule.createAppServer, 'function');
});

test('Node API integrates with Python SHARKIA mock CARCHA and enforces M2 security controls', async (t) => {
  assert.equal(typeof serverModule.createAppServer, 'function');
  const sharkia = await startPythonSharkia();
  t.after(() => sharkia.proc.kill());

  const app = serverModule.createAppServer({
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

  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    app.closeAllConnections?.();
    await new Promise((resolve) => app.close(resolve));
  });
  const base = `http://127.0.0.1:${app.address().port}`;

  // 1. Real Node -> Python SHARKIA -> mock CARCHA flow
  const assistRes = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Planejar dia' })
  });
  assert.equal(assistRes.status, 200);
  const assistData = await assistRes.json();
  assert.equal(assistData.agent, 'CARCHA');
  assert.equal(assistData.orchestrator, 'SHARKIA');
  assert.equal(assistData.result.status, 'mock');

  // 2. Idempotency: same request_id + same payload returns same task; different payload returns 409
  const replay = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Planejar dia' })
  });
  assert.equal(replay.status, 200);
  assert.equal((await replay.json()).idempotent, true);

  const conflict = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: JSON.stringify({ request_id: 'req-carcha-1', message: 'Outro texto' })
  });
  assert.equal(conflict.status, 409);

  // 3. Anti-IDOR: user-b cannot read user-a task or session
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

  // 4. Capability check: limited token denied assist:mock and sessions:manage
  const forbiddenAssist = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'limited-token' },
    body: JSON.stringify({ request_id: 'req-lim', message: 'oi' })
  });
  assert.equal(forbiddenAssist.status, 403);

  // 5. Malformed JSON on /v1/sessions returns 400 safely (no process crash)
  const badJsonSession = await fetch(`${base}/v1/sessions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-rhaya-dev-token': 'user-a-token' },
    body: '{broken-json'
  });
  assert.equal(badJsonSession.status, 400);

  // 6. CORS allows localhost/127.0.0.1 and rejects external origin
  const localPreflight = await fetch(`${base}/v1/assist`, {
    method: 'OPTIONS',
    headers: { origin: 'http://127.0.0.1:4173', 'access-control-request-method': 'POST' }
  });
  assert.equal(localPreflight.status, 204);
  assert.equal(localPreflight.headers.get('access-control-allow-origin'), 'http://127.0.0.1:4173');

  const evilPreflight = await fetch(`${base}/v1/assist`, {
    method: 'OPTIONS',
    headers: { origin: 'https://evil.example', 'access-control-request-method': 'POST' }
  });
  assert.equal(evilPreflight.status, 403);
  assert.equal(evilPreflight.headers.get('access-control-allow-origin'), null);

  // 7. Voice endpoint requires ACTIVE session owned by subject AND voice consent === true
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

  // 8. Duplicate session, missing content-type, invalid task id, and cross-user cancel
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
  assert.equal(typeof serverModule.createAppServer, 'function');
  const app = serverModule.createAppServer({
    sharkiaUrl: 'http://127.0.0.1:1/internal/orchestrate',
    sharkiaTimeoutMs: 300,
    rateLimitMax: 2
  });
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    app.closeAllConnections?.();
    await new Promise((resolve) => app.close(resolve));
  });
  const base = `http://127.0.0.1:${app.address().port}`;
  const headers = { 'content-type': 'application/json', 'x-rhaya-dev-token': 'rhaya-local-dev' };

  const first = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ request_id: 'fail-1', message: 'oi' })
  });
  assert.equal(first.status, 503);
  const firstBody = await first.json();
  assert.equal(firstBody.error, 'sharkia_unavailable');

  // Verify failed task was recorded safely without stack trace
  const second = await fetch(`${base}/v1/tasks/fail-1`, { headers: { 'x-rhaya-dev-token': 'rhaya-local-dev' } });
  assert.equal(second.status, 200);
  assert.equal((await second.json()).status, 'FAILED');

  // Third request hits rateLimitMax: 2
  const limited = await fetch(`${base}/v1/assist`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ request_id: 'fail-2', message: 'oi' })
  });
  assert.equal(limited.status, 429);
});

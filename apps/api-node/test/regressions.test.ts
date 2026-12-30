import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAppServer, type AppServerOptions } from '../src/server.js';
import { readMemory, remember } from '../src/memory.js';
import { MemoryStore } from '../src/memory-store.js';
import { MAX_BODY } from '../src/http-utils.js';
import type { SharkiaClientResult } from '../src/sharkia-client.js';

const HEADERS = { 'content-type': 'application/json', 'x-rhaya-dev-token': 't' };
const SUCCESS: SharkiaClientResult = {
  ok: true,
  data: { task_id: 'x', status: 'COMPLETED', result: { message: 'ok' } }
};

async function withApp(
  options: AppServerOptions,
  run: (call: (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }>) => Promise<void>
) {
  const app = createAppServer({ devToken: 't', orchestrate: async () => SUCCESS, ...options });
  await new Promise<void>((resolve) => app.listen(0, '127.0.0.1', resolve));
  const address = app.address();
  if (!address || typeof address === 'string') throw new Error('invalid_address');
  const base = `http://127.0.0.1:${address.port}`;
  try {
    await run(async (method, route, body) => {
      const response = await fetch(`${base}${route}`, {
        method,
        headers: HEADERS,
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      return { status: response.status, body: await response.json() };
    });
  } finally {
    app.closeAllConnections();
    await new Promise<void>((resolve) => app.close(() => resolve()));
  }
}

for (const [label, reply] of [
  ['success', SUCCESS],
  ['failure', { ok: false, status: 503, error: 'sharkia_unavailable' }]
] as const) {
  test(`cancellation survives a late orchestrator ${label}`, async () => {
    let started!: () => void;
    let release!: () => void;
    const running = new Promise<void>((resolve) => (started = resolve));
    const orchestrate = () =>
      new Promise<SharkiaClientResult>((resolve) => {
        release = () => resolve(reply);
        started();
      });
    await withApp({ orchestrate }, async (call) => {
      const pending = call('POST', '/v1/assist', { request_id: 'c1', message: 'x' });
      await running;
      assert.equal((await call('POST', '/v1/tasks/c1/cancel')).body.status, 'CANCELLED');
      release();
      const assisted = await pending;
      assert.equal(assisted.body.status, 'CANCELLED');
      assert.equal(assisted.body.result, null);
      assert.equal((await call('GET', '/v1/tasks/c1')).body.status, 'CANCELLED');
    });
  });
}

test('expired session loses voice access and consent', async (t) => {
  await withApp({}, async (call) => {
    await call('POST', '/v1/sessions', { session_id: 's1' });
    await call('POST', '/v1/sessions/s1/transition', { state: 'ACTIVE' });
    await call('POST', '/v1/sessions/s1/voice-consent', { enabled: true });
    const later = Date.now() + 2 * 60 * 60 * 1000;
    t.mock.method(Date, 'now', () => later);
    assert.equal((await call('POST', '/v1/voice/tts', { session_id: 's1', text: 'oi' })).status, 409);
    const read = await call('GET', '/v1/sessions/s1');
    assert.equal(read.body.state, 'EXPIRED');
    assert.equal(read.body.consent.voice, false);
  });
});

test('memory ids are scoped per subject', async () => {
  remember({ id: 'shared', subject: 'alice', content: 'a', consent: true });
  remember({ id: 'shared', subject: 'bob', content: 'b', consent: true });
  assert.equal(readMemory('shared', 'alice')?.content, 'a');

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rhaya-mem-'));
  const store = new MemoryStore(path.join(dir, 'm.json'));
  await store.remember({ id: 'shared', subject: 'alice', content: 'a', consent: true });
  await store.remember({ id: 'shared', subject: 'bob', content: 'b', consent: true });
  assert.equal((await store.read('shared', 'alice'))?.content, 'a');
  await fs.rm(dir, { recursive: true, force: true });
});

test('request_id must be addressable as a task id', async () => {
  await withApp({}, async (call) => {
    for (const id of ['a b/c', '..', '.']) {
      assert.equal((await call('POST', '/v1/assist', { request_id: id, message: 'x' })).status, 400, id);
    }
  });
});

test('oversized body is rejected and the connection closed', async () => {
  await withApp({}, async (call) => {
    const reply = await call('POST', '/v1/assist', { request_id: 'big', message: 'x'.repeat(MAX_BODY * 4) });
    assert.equal(reply.status, 413);
  });
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { validRequest } from '../src/server.mjs';
import { authenticate, canUse } from '../src/auth.mjs';
import { createTaskStore } from '../src/tasks.mjs';

test('accepts a bounded RHAYA request', () => {
  assert.equal(validRequest({ request_id: 'm0-1', message: 'olá' }), true);
});

test('rejects missing, whitespace-only, or oversized message', () => {
  assert.equal(validRequest({ request_id: 'm0-1' }), false);
  assert.equal(validRequest({ request_id: 'm0-1', message: '   ' }), false);
  assert.equal(validRequest({ request_id: 'm0-1', message: 'x'.repeat(10001) }), false);
});

test('accepts object context and rejects array context', () => {
  assert.equal(validRequest({ request_id: 'm0-2', message: 'ok', context: {} }), true);
  assert.equal(validRequest({ request_id: 'm0-3', message: 'ok', context: [] }), false);
});

test('requires local identity and limits capability', () => {
  const denied = authenticate({});
  const granted = authenticate({ 'x-rhaya-dev-token': 'rhaya-local-dev' });
  assert.equal(denied.ok, false);
  assert.equal(granted.ok, true);
  assert.equal(canUse(granted, 'assist:mock'), true);
  assert.equal(canUse(granted, 'tasks:read'), true);
  assert.equal(canUse(granted, 'sessions:manage'), true);
  assert.equal(canUse(granted, 'voice:mock'), true);
  assert.equal(canUse(granted, 'shell:execute'), false);
});

test('task store allows cancellation while RUNNING and prevents cross-subject cancel', () => {
  const store = createTaskStore();
  const started = store.beginTask({
    requestId: 't-run',
    subject: 'u1',
    message: 'teste',
    capability: 'assist:mock',
    correlationId: 'c1'
  });
  assert.equal(started.task.status, 'RUNNING');
  assert.equal(store.cancelTask('t-run', 'u2'), null);
  const cancelled = store.cancelTask('t-run', 'u1');
  assert.equal(cancelled.status, 'CANCELLED');
  assert.equal(store.cancelTask('t-run', 'u1'), null);
});

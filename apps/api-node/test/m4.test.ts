import test from 'node:test';
import assert from 'node:assert/strict';
import { forgetMemory, readMemory, remember } from '../src/memory.js';

test('memory requires consent and enforces ownership', () => {
  assert.throws(() => remember({ id: 'm1', subject: 'u1', content: 'x' }), /memory_consent_required/);
  remember({ id: 'm1', subject: 'u1', content: 'x', consent: true });
  assert.equal(readMemory('m1', 'u2'), null);
  assert.equal(readMemory('m1', 'u1')?.content, 'x');
});

test('memory expires and can be explicitly deleted', () => {
  remember({ id: 'm2', subject: 'u1', content: 'temporary', consent: true, retentionMs: 10, now: 1000 });
  assert.equal(readMemory('m2', 'u1', 1011), null);
  remember({ id: 'm3', subject: 'u1', content: 'delete me', consent: true });
  assert.equal(forgetMemory('m3', 'u1'), true);
  assert.equal(readMemory('m3', 'u1'), null);
});

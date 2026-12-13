import test from 'node:test';
import assert from 'node:assert/strict';
import { validRequest } from '../src/server.mjs';

test('accepts a bounded RHAYA request', () => {
  assert.equal(validRequest({ request_id: 'm0-1', message: 'olá' }), true);
});

test('rejects missing or oversized message', () => {
  assert.equal(validRequest({ request_id: 'm0-1' }), false);
  assert.equal(validRequest({ request_id: 'm0-1', message: 'x'.repeat(10001) }), false);
});

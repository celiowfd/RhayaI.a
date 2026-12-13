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

test('accepts object context and rejects array context', () => {
  assert.equal(validRequest({ request_id: 'm0-2', message: 'ok', context: {} }), true);
  assert.equal(validRequest({ request_id: 'm0-3', message: 'ok', context: [] }), false);
});

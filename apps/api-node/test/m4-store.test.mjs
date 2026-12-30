import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { MemoryStore } from '../src/memory-store.mjs';

test('file-backed memory persists, isolates owners, exports and deletes', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rhaya-m4-'));
  const file = path.join(dir, 'memory.json');
  const first = await new MemoryStore(file).load();
  await first.remember({ id: 'p1', subject: 'u1', content: 'private', consent: true });
  const second = await new MemoryStore(file).load();
  assert.equal((await second.read('p1', 'u2')), null);
  assert.equal((await second.read('p1', 'u1')).content, 'private');
  assert.equal(second.exportSubject('u1').records.length, 1);
  assert.equal(await second.forget('p1', 'u1'), true);
  const third = await new MemoryStore(file).load();
  assert.equal(await third.read('p1', 'u1'), null);
  assert.equal(third.exportSubject('u1').audit.length, 2);
  await fs.rm(dir, { recursive: true, force: true });
});

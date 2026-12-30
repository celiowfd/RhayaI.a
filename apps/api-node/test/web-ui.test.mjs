import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssistPayload, formatAssistantLabel, resolveApiErrorMessage } from '../../web/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(__dirname, '../../web');

test('web helpers format mock label and safe error messages without leaking internals', () => {
  const payload = buildAssistPayload('  Planejar semana  ', 'req-ui-1');
  assert.deepEqual(payload, { request_id: 'req-ui-1', message: 'Planejar semana' });

  const label = formatAssistantLabel({ agent: 'CARCHA', task_id: 'req-ui-1' });
  assert.match(label, /SHARKIA\/CARCHA \(mock\)/);
  assert.match(label, /req-ui-1/);

  assert.match(resolveApiErrorMessage(401), /token local/i);
  assert.match(resolveApiErrorMessage(503, 'sharkia_unavailable'), /SHARKIA indisponível/i);
  assert.equal(resolveApiErrorMessage(500, 'stack_trace').includes('stack_trace'), false);
});

test('web UI enforces XSS-safe DOM writes, accessibility landmarks, and no hardcoded dev tokens', async () => {
  const [html, js] = await Promise.all([
    fs.readFile(path.join(webDir, 'index.html'), 'utf8'),
    fs.readFile(path.join(webDir, 'app.js'), 'utf8')
  ]);

  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /role="status"/);
  assert.match(html, /for="dev-token"/);
  assert.match(html, /for="voice-consent"/);
  assert.match(html, /DEMO LOCAL/);
  assert.equal(js.includes('innerHTML'), false);
  assert.equal(js.includes('rhaya-local-dev'), false);
});

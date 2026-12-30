import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { findRepoRoot } from './sharkia-fixture.js';

test('React Command Center enforces XSS-safe rendering, accessibility, and no hardcoded dev tokens', async () => {
  const repoRoot = findRepoRoot(import.meta.url);
  const ccDir = path.join(repoRoot, 'apps', 'command-center');
  const [html, appTsx, apiTs] = await Promise.all([
    fs.readFile(path.join(ccDir, 'index.html'), 'utf8'),
    fs.readFile(path.join(ccDir, 'src', 'App.tsx'), 'utf8'),
    fs.readFile(path.join(ccDir, 'src', 'api.ts'), 'utf8')
  ]);

  assert.match(html, /lang="pt-BR"/);
  assert.match(appTsx, /aria-live="polite"/);
  assert.match(appTsx, /role="status"/);
  assert.match(appTsx, /htmlFor="dev-token"/);
  assert.match(appTsx, /htmlFor="voice-consent"/);
  assert.match(appTsx, /DEMO LOCAL/);
  assert.equal(appTsx.includes('dangerouslySetInnerHTML'), false);
  assert.equal(apiTs.includes('rhaya-local-dev'), false);
});

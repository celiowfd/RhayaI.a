import { defineConfig, devices } from '@playwright/test';

const root = '../..';
// Dedicated ports, so the suite never collides with a locally running stack.
const SHARKIA = 'http://127.0.0.1:18788';
const API = 'http://127.0.0.1:18787';
const UI = 'http://127.0.0.1:15173';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: UI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-360', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 } } }
  ],
  webServer: [
    {
      command: 'node scripts/run-python.mjs -m services.sharkia.app',
      cwd: root,
      // Every request asks for approval, so the suite exercises the whole flow with the mock.
      env: { PORT: '18788', RHAYA_APPROVAL_POLICY: 'always' },
      url: `${SHARKIA}/health`
    },
    {
      command: 'node apps/api-node/dist/src/server.js',
      cwd: root,
      env: { PORT: '18787', SHARKIA_URL: `${SHARKIA}/internal/orchestrate` },
      url: `${API}/health`
    },
    {
      command: 'npx vite --port 15173 --strictPort',
      env: { VITE_RHAYA_API_URL: API },
      url: UI
    }
  ]
});

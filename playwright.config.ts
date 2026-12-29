import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  fullyParallel: true,
  workers: 4,
  // Uses the installed Chrome. Set PW_CHANNEL=msedge to use Edge instead.
  use: { channel: process.env.PW_CHANNEL ?? 'chrome', baseURL: 'http://localhost:4173', viewport: { width: 1440, height: 960 } },
  // Serves the last build: `npm run e2e` builds first.
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 120_000 },
});

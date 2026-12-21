import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  // The tests share one server and one database, so they run one after another.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 30_000,
  // On CI also an HTML report (playwright-report/), which the workflow uploads on failure.
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: 'http://localhost:8100',
    channel: 'chrome',
    locale: 'es-MX',
    timezoneId: 'America/Mexico_City',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node e2e/server.mjs',
    cwd: '..',
    url: 'http://localhost:8100/api/health',
    reuseExistingServer: false,
    timeout: 60_000,
  },
})

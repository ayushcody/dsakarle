import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests (tests/e2e). Runs against `next dev` on port 3100 with the dev film
 * fixtures and placeholder media (`npm run films:placeholder`).
 *
 * Where Playwright's bundled browser is missing, point at another Chromium:
 *   PW_CHROMIUM_PATH=/path/to/chromium npm run test:e2e
 */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined },
      },
    },
  ],
  webServer: {
    command: 'npm run films:placeholder && npm run dev -- -p 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: true,
    timeout: 240_000,
  },
})

import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';
import { env } from './src/config/env';

/**
 * Four projects:
 * - chromium, firefox, webkit run the UI specs against SauceDemo
 * - api runs the API specs against Restful Booker and does not launch a browser
 *
 * baseURL is set on each project, not once for the whole config.
 * One global baseURL would send API calls to the shop, or shop pages to the API.
 *
 * GitHub Actions sets CI=true. That is what turns retries on.
 * Locally, retries stay off so a failure is shown on the first run.
 */
const reporter: PlaywrightTestConfig['reporter'] = process.env.CI
  ? [['github'], ['list'], ['html', { open: 'never' }]]
  : [['list'], ['html', { open: 'never' }]];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // Two workers in CI keeps the public demo API from being flooded.
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter,
  use: {
    // SauceDemo marks controls with data-test, not data-testid.
    testIdAttribute: 'data-test',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // Keep a trace, a screenshot, and a video only when a test fails.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: env.uiBaseUrl },
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], baseURL: env.uiBaseUrl },
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'], baseURL: env.uiBaseUrl },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiBaseUrl },
    },
  ],
});

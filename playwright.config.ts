import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 1,
  timeout: 60_000,

  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
    ['junit', { outputFile: 'results/junit.xml' }],
  ],

  use: {
    baseURL: 'https://bookcart.azurewebsites.net',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    // Setup project: creates a logged-in auth state
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    // Chromium — uses saved auth for authenticated tests
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Auth state is loaded here; individual tests that need
        // a fresh anonymous session simply call page.goto() without it.
        storageState: 'fixtures/auth.json',
      },
      dependencies: ['setup'],
      testIgnore: ['**/visual.spec.ts', '**/api.spec.ts'],
    },

    // Firefox
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'fixtures/auth.json',
      },
      dependencies: ['setup'],
      testIgnore: ['**/visual.spec.ts', '**/api.spec.ts'],
    },

    // WebKit / Safari
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        storageState: 'fixtures/auth.json',
      },
      dependencies: ['setup'],
      testIgnore: ['**/visual.spec.ts', '**/api.spec.ts'],
    },

    // Mobile Chrome
    {
      name: 'Mobile Chrome',
      use: {
        ...devices['Pixel 5'],
        storageState: 'fixtures/auth.json',
      },
      dependencies: ['setup'],
      testIgnore: ['**/visual.spec.ts', '**/api.spec.ts'],
    },

    // API tests — no browser, no stored auth (tests handle their own auth via HTTP)
    {
      name: 'api',
      testMatch: '**/api.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },

    // Visual regression — chromium only, no stored auth
    {
      name: 'visual',
      testMatch: '**/visual.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],

  outputDir: 'test-results/',
});

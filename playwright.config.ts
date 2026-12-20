import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config for the final task (automationexercise.com).
 * CI-aware settings follow the "Environment Detection" pattern from the CI/CD lesson.
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { detail: true, resultsDir: 'allure-results', suiteTitle: false }],
  ],

  use: {
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    headless: true,
  },

  projects: [
    {
      name: 'automation-exercise',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.BASE_URL ?? 'https://automationexercise.com',
      },
      testMatch: '**/finalTask.spec.ts',
    },
    // Only used by the AI agents in .claude/agents to open a ready page (see tests/seed.spec.ts)
    {
      name: 'agent-seed',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.BASE_URL ?? 'https://automationexercise.com',
      },
      testMatch: '**/seed.spec.ts',
    },
  ],
});

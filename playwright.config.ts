import { defineConfig, devices } from '@playwright/test'

// WebKit is the engine the app really runs on. CI installs it; set WEBKIT=1 to use it locally.
const webkit = Boolean(process.env.CI || process.env.WEBKIT)
const phone = { ...devices['iPhone 14'], timezoneId: 'America/St_Johns' }

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  outputDir: 'test-results/e2e',
  timeout: 20_000,
  use: { actionTimeout: 5_000, baseURL: 'http://127.0.0.1:4173', trace: process.env.CI ? 'retain-on-failure' : 'off' },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'chromium', use: { ...phone, browserName: 'chromium' } },
    ...(webkit ? [{ name: 'webkit', use: { ...phone, browserName: 'webkit' as const } }] : []),
  ],
})

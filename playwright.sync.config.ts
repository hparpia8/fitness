import { defineConfig, devices } from '@playwright/test'

// The app against a real local Supabase. The build points at it through the usual variables.
const env = {
  VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_local',
}

export default defineConfig({
  testDir: 'tests/sync',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  outputDir: 'test-results/sync',
  use: { ...devices['iPhone 14'], browserName: 'chromium', baseURL: 'http://127.0.0.1:4174' },
  webServer: [
    {
      command: 'node scripts/local-supabase.mjs',
      url: 'http://127.0.0.1:54321/auth/v1/health',
      timeout: 120_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
    },
    {
      command:
        'npx vite build --outDir dist-sync --logLevel warn && npx vite preview --outDir dist-sync --host 127.0.0.1 --port 4174 --strictPort --bypass-lock',
      url: 'http://127.0.0.1:4174',
      env,
    },
  ],
})

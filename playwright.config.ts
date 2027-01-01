import { defineConfig, devices } from '@playwright/test'

const port = process.env.PREVIEW_PORT ?? '4173'
const localUrl = `http://127.0.0.1:${port}/bjcp-written-mock-exam/`
// Set SMOKE_URL to run the smoke tests against a deployed site instead of a local preview.
const deployedUrl = process.env.SMOKE_URL

export default defineConfig({
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: deployedUrl ?? localUrl,
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'e2e', testMatch: '*.e2e.ts' },
    { name: 'smoke', testMatch: '*.smoke.ts' },
  ],
  webServer: deployedUrl
    ? undefined
    : { command: 'npm run preview', url: localUrl, reuseExistingServer: false },
})

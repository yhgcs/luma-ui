import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 45000,
  expect: { timeout: 5000 },
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    locale: 'zh-CN',
    viewport: { width: 1366, height: 840 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  webServer: {
    command: 'npm run preview -w @luma-kit/site -- --strictPort',
    url: 'http://127.0.0.1:4173/',
    timeout: 30000,
    reuseExistingServer: false,
  },
})

const { defineConfig } = require('@playwright/test')
module.exports = defineConfig({
  testDir: './e2e', workers: 1, timeout: 30000,
  reporter: [['list'], ['json', { outputFile: '../tmp/e2e-results.json' }]],
  use: { baseURL: 'http://localhost:5173', channel: process.env.CI ? 'chromium' : 'msedge', headless: true, screenshot: 'only-on-failure', launchOptions: { args: ['--disk-cache-size=1'] } },
  outputDir: '../tmp/playwright',
  webServer: [
    { command: 'npm run serve -- --host 127.0.0.1 --port 5173 --strictPort', url: 'http://localhost:5173', reuseExistingServer: !process.env.CI }
  ]
})

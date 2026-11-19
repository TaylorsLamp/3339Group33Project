const { test: base, expect } = require('@playwright/test')
const mongoose = require('../../backend/node_modules/mongoose')
const { initialize } = require('../../backend/scripts/init-db')
const { createApp } = require('../../backend/app')

// Browser tests use actual Express/MongoDB with a disposable database, never the grading URI.
const test = base.extend({
  appApi: [async ({}, use) => {
    const database = `group33_browser_${process.pid}_${Date.now()}`
    Object.assign(process.env, {
      MONGO_URL: `mongodb://127.0.0.1:27017/${database}`,
      ORG_ID: '333900000000000000000033',
      JWT_SECRET: 'browser-tests-only-secret-at-least-32-characters',
      CORS_ORIGIN: 'http://localhost:5173',
      SEED_VIEWER_USERNAME: 'user', SEED_VIEWER_PASSWORD: 'user',
      SEED_EDITOR_USERNAME: 'admin', SEED_EDITOR_PASSWORD: 'admin'
    })
    let server
    try {
      await initialize()
      server = createApp().listen(0, '127.0.0.1')
      await new Promise(resolve => server.once('listening', resolve))
      await use({ origin: `http://127.0.0.1:${server.address().port}` })
    } finally {
      if (server) await new Promise(resolve => server.close(resolve))
      if (mongoose.connection.name === database) await mongoose.connection.dropDatabase()
      await mongoose.disconnect()
    }
  }, { scope: 'worker' }],
  page: async ({ page, appApi }, use) => {
    // Forward the production bundle's API requests to the real, isolated test API.
    // No JSON responses or application behavior are mocked here.
    await page.route('http://localhost:3000/**', async route => {
      const request = route.request()
      const url = new URL(request.url())
      const response = await page.request.fetch(appApi.origin + url.pathname + url.search, {
        method: request.method(), headers: request.headers(), data: request.postDataBuffer() || undefined
      })
      await route.fulfill({ response })
    })
    await use(page)
  }
})
module.exports = { test, expect }

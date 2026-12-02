const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { loadConfig } = require('./config');

function getAllowedOrigins(configuredOrigin) {
  const configuredUrl = new URL(configuredOrigin);
  const alternateHost = configuredUrl.hostname === 'localhost'
    ? '127.0.0.1'
    : configuredUrl.hostname === '127.0.0.1'
      ? 'localhost'
      : null;

  if (!alternateHost) return [configuredOrigin];

  configuredUrl.hostname = alternateHost;
  return [configuredOrigin, configuredUrl.origin];
}

function createApp() {
  const app = express();
  app.use(cors({ origin: getAllowedOrigins(process.env.CORS_ORIGIN) }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable', db: connected ? 'connected' : 'disconnected' });
  });
  for (const route of ['clients', 'events', 'org', 'services', 'users']) app.use('/' + route, require('./routes/' + route));
  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use((err, req, res, next) => {
    const badInput = ['ValidationError', 'CastError', 'StrictModeError'].includes(err.name) || err.type === 'entity.parse.failed';
    const status = badInput ? 400 : err.code === 11000 ? 409 : err.status || 500;
    res.status(status).json({ error: badInput ? 'Invalid request data' : status === 409 ? 'Record already exists' : status < 500 ? err.message : 'Server error' });
  });
  return app;
}
async function start() {
  loadConfig();
  mongoose.set('strictQuery', false);
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  return createApp().listen(process.env.PORT || 3000, () => console.log('Backend ready'));
}
if (require.main === module) start().catch(() => {
  console.error('Backend startup failed. Check backend/.env and MongoDB access.');
  process.exitCode = 1;
});
module.exports = { createApp, start };

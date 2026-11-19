const path = require('path');
const mongoose = require('mongoose');
function loadConfig({ seed = false } = {}) {
  mongoose.set('strictQuery', false);
  require('dotenv').config({ path: path.join(__dirname, '.env') });
  const required = ['MONGO_URL', 'ORG_ID', 'JWT_SECRET', 'CORS_ORIGIN'];
  if (seed) required.push('SEED_VIEWER_USERNAME', 'SEED_VIEWER_PASSWORD', 'SEED_EDITOR_USERNAME', 'SEED_EDITOR_PASSWORD');
  if (required.some(key => !process.env[key]) || !mongoose.isValidObjectId(process.env.ORG_ID) ||
      !/^mongodb(\+srv)?:\/\//.test(process.env.MONGO_URL) || process.env.JWT_SECRET.length < 32) {
    throw new Error('Configure MONGO_URL, valid ORG_ID, JWT_SECRET (32+ characters), CORS_ORIGIN and seed credentials in backend/.env');
  }
  const origin = new URL(process.env.CORS_ORIGIN);
  if (!['http:', 'https:'].includes(origin.protocol) || origin.origin !== process.env.CORS_ORIGIN) throw new Error('CORS_ORIGIN must be one HTTP(S) origin without a trailing slash');
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
}
module.exports = { loadConfig };

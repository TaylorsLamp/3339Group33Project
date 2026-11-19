const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { loadConfig } = require('../config');
const { orgs, users, clients, services, events } = require('../models/models');

async function initialize() {
  loadConfig({ seed: true });
  if (process.env.SEED_VIEWER_USERNAME !== 'user' || process.env.SEED_VIEWER_PASSWORD !== 'user' ||
      process.env.SEED_EDITOR_USERNAME !== 'admin' || process.env.SEED_EDITOR_PASSWORD !== 'admin') {
    throw new Error('Grading accounts must be user/user and admin/admin');
  }
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  await users.createIndexes();
  const org = new mongoose.Types.ObjectId(process.env.ORG_ID);
  await orgs.updateOne({ _id: org }, { $setOnInsert: { name: 'Group 33 Community Health' } }, { upsert: true });
  for (const [role, prefix] of [['viewer', 'VIEWER'], ['editor', 'EDITOR']]) {
    const username = process.env[`SEED_${prefix}_USERNAME`];
    // Deliberately synchronize only the two documented demo accounts.
    await users.updateOne({ org, username }, {
      $set: { role, password: await bcrypt.hash(process.env[`SEED_${prefix}_PASSWORD`], 12) },
      $setOnInsert: { _id: new mongoose.Types.ObjectId() }
    }, { upsert: true, runValidators: true });
  }
  // IDs derive from the organization and sample number, making reruns idempotent.
  const crypto = require('crypto');
  const id = (kind, index) => new mongoose.Types.ObjectId(crypto.createHash('sha256').update(`${org}:${kind}:${index}`).digest('hex').slice(0, 24));
  for (let i = 1; i <= 15; i++) {
    await clients.updateOne({ _id: id('client', i), orgs: org }, { $setOnInsert: {
      firstName: 'Demo', lastName: `Client ${String(i).padStart(2, '0')}`,
      phoneNumber: { primary: `713555${String(i).padStart(4, '0')}` },
      address: { city: 'Houston', zip: i % 2 ? '77002' : '77004' }, orgs: [org]
    } }, { upsert: true, runValidators: true });
    await services.updateOne({ _id: id('service', i), org }, { $setOnInsert: {
      name: `Demo Service ${String(i).padStart(2, '0')}`, description: 'Course demonstration service', status: 'Active', org
    } }, { upsert: true, runValidators: true });
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + i - 8);
    date.setUTCHours(12, 0, 0, 0);
    await events.updateOne({ _id: id('event', i), org }, { $setOnInsert: {
      name: `Demo Event ${String(i).padStart(2, '0')}`, org, date,
      description: 'Course demonstration event', services: [id('service', i)],
      address: { city: 'Houston', zip: '77002' }, attendees: i === 1 ? [id('client', 1)] : []
    } }, { upsert: true, runValidators: true });
  }
  console.log('Initialized organization, user/user (viewer), admin/admin (editor), 15 clients, 15 services, 15 events and a sample registration. Existing sample records preserved.');
}
if (require.main === module) initialize().catch(err => {
  console.error(err.name === 'Error' && !err.message.includes('mongodb') ? err.message : 'Database initialization failed. Check configuration, network access and database permissions.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
module.exports = { initialize };

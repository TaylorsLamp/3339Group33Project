const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { createApp } = require('../app');
const models = require('../models/models');
const { initialize } = require('../scripts/init-db');

test('Sprint 3 API and database integration', async t => {
  // A new database per run; never uses MONGO_URL from the grading .env.
  const database = `group33_test_${Date.now()}_${process.pid}`;
  process.env.MONGO_URL = `mongodb://127.0.0.1:27017/${database}`;
  process.env.ORG_ID = '333900000000000000000033';
  process.env.JWT_SECRET = 'integration-tests-only-secret-32-characters';
  process.env.CORS_ORIGIN = 'http://localhost:5173';
  Object.assign(process.env, { SEED_VIEWER_USERNAME: 'user', SEED_VIEWER_PASSWORD: 'user', SEED_EDITOR_USERNAME: 'admin', SEED_EDITOR_PASSWORD: 'admin' });
  await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    if (mongoose.connection.name === database) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  async function request(path, { method = 'GET', token, body, headers = {} } = {}) {
    const res = await fetch(origin + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
    return { status: res.status, data: await res.json(), headers: res.headers };
  }
  let editor, viewer, client, event, service;
  await t.test('initializer is repeatable and accounts contain bcrypt hashes', async () => {
    await initialize();
    await initialize();
    for (const name of ['clients', 'services', 'events']) assert.equal(await models[name].countDocuments({}), 15);
    assert.equal(await models.users.countDocuments({}), 2);
    assert.equal(await models.orgs.countDocuments({}), 1);
    assert.equal(await bcrypt.compare('admin', (await models.users.findOne({ username: 'admin' })).password), true);
    for (const username of ['admin', 'user']) {
      const login = await request('/users/login', { method: 'POST', body: { username, password: username } });
      assert.equal(login.status, 200);
      const decoded = jwt.verify(login.data.token, process.env.JWT_SECRET);
      assert.equal(decoded.name, username);
      assert.equal(decoded.orgId, process.env.ORG_ID);
      if (username === 'admin') editor = login.data.token; else viewer = login.data.token;
    }
    client = await models.clients.findOne({});
    event = await models.events.findOne({ attendees: { $size: 0 } });
    service = await models.services.findOne({});
  });
  await t.test('health, CORS, authentication and uniform errors', async () => {
    assert.deepEqual((await request('/health')).data, { status: 'ok', db: 'connected' });
    assert.equal((await request('/health', { headers: { Origin: 'http://localhost:5173' } })).headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.equal((await request('/health', { headers: { Origin: 'http://127.0.0.1:5173' } })).headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
    assert.notEqual((await request('/health', { headers: { Origin: 'https://untrusted.invalid' } })).headers.get('access-control-allow-origin'), 'https://untrusted.invalid');
    for (const path of ['/clients', '/events', '/services', '/clients/byzip', '/events/attendance']) assert.equal((await request(path)).status, 401);
    assert.equal((await request('/clients', { token: 'invalid' })).status, 401);
    assert.equal((await request('/clients', { token: jwt.sign({ role: 'viewer', orgId: process.env.ORG_ID }, process.env.JWT_SECRET, { expiresIn: -1 }) })).status, 401);
    assert.deepEqual(await request('/missing').then(({ status, data }) => ({ status, data })), { status: 404, data: { error: 'Route not found' } });
    assert.equal((await request('/clients/id/invalid', { token: editor })).status, 400);
    const a = await request('/users/login', { method: 'POST', body: { username: 'absent', password: 'wrong' } });
    const b = await request('/users/login', { method: 'POST', body: { username: 'admin', password: 'wrong' } });
    assert.deepEqual(a.data, b.data);
    const original = models.clients.find;
    try {
      models.clients.find = () => { throw new Error('private database details'); };
      const failure = await request('/clients', { token: editor });
      assert.equal(failure.status, 500);
      assert.deepEqual(failure.data, { error: 'Server error' });
    } finally { models.clients.find = original; }
  });
  await t.test('viewer can read but every mutation is denied', async () => {
    for (const resource of ['clients', 'services', 'events']) {
      assert.equal((await request('/' + resource, { token: viewer })).data.length, 15);
      for (const [method, path] of [['POST', ''], ['PUT', '/update/' + client._id], ['DELETE', '/' + client._id]]) {
        assert.equal((await request('/' + resource + path, { method, token: viewer, body: {} })).status, 403);
      }
    }
    for (const action of ['register', 'deregister']) assert.equal((await request(`/events/${action}?event=${event._id}&client=${client._id}`, { method: 'PUT', token: viewer })).status, 403);
  });
  await t.test('organization isolation covers reads, mutations, aggregates and linked records', async () => {
    const otherOrg = new mongoose.Types.ObjectId();
    const other = jwt.sign({ name: 'other', role: 'editor', orgId: String(otherOrg) }, process.env.JWT_SECRET);
    for (const [resource, id] of [['clients', client._id], ['events', event._id], ['services', service._id]]) {
      assert.deepEqual((await request('/' + resource, { token: other })).data, []);
      for (const [method, path] of [['GET', '/id/'], ['PUT', '/update/'], ['DELETE', '/']]) assert.equal((await request('/' + resource + path + id, { method, token: other, ...(method === 'PUT' ? { body: { name: 'Changed' } } : {}) })).status, 404);
    }
    for (const path of ['/clients/byzip', '/events/attendance']) assert.deepEqual((await request(path, { token: other })).data, []);
    const foreignClient = await models.clients.create({ firstName: 'Other', lastName: 'Org', phoneNumber: { primary: '555' }, address: { city: 'Houston' }, orgs: [otherOrg] });
    for (const action of ['register', 'deregister']) assert.equal((await request(`/events/${action}?event=${event._id}&client=${foreignClient._id}`, { method: 'PUT', token: editor })).status, 404);
    assert.equal((await request('/events', { method: 'POST', token: other, body: { name: 'Bad link', date: new Date(), services: [service._id] } })).status, 404);
  });
  await t.test('registration is atomic and deregistration is idempotent', async () => {
    const path = action => `/events/${action}?event=${event._id}&client=${client._id}`;
    const results = await Promise.all([request(path('register'), { method: 'PUT', token: editor }), request(path('register'), { method: 'PUT', token: editor })]);
    assert.ok(results.every(result => result.status === 200));
    const created = results.find(result => result.data._id);
    assert.equal(created.data._id, String(event._id));
    assert.deepEqual(created.data.attendees, [String(client._id)]);
    assert.ok(results.some(result => result.data.message === 'Already registered'));
    assert.equal((await models.events.findById(event._id)).attendees.length, 1);
    assert.equal((await request('/events/' + event._id, { method: 'DELETE', token: editor })).status, 409);
    const removed = await request(path('deregister'), { method: 'PUT', token: editor });
    assert.equal(removed.status, 200);
    assert.equal(removed.data._id, String(event._id));
    assert.deepEqual(removed.data.attendees, []);
    assert.deepEqual((await request(path('deregister'), { method: 'PUT', token: editor })).data, { message: 'Not registered' });
  });
  await t.test('editor CRUD validates data and ignores organization changes', async () => {
    const definitions = [
      ['clients', { firstName: 'New', lastName: 'Client', phoneNumber: { primary: '555' }, address: { city: 'Houston' } }, { firstName: 'Updated' }],
      ['services', { name: 'New service', status: 'Active' }, { name: 'Updated' }],
      ['events', { name: 'New event', date: new Date(), services: [] }, { name: 'Updated' }]
    ];
    for (const [resource, body, update] of definitions) {
      assert.equal((await request('/' + resource, { method: 'POST', token: editor, body: {} })).status, 400);
      assert.equal((await request('/' + resource, { method: 'POST', token: editor, body })).status, 201);
      const record = (await request('/' + resource, { token: editor })).data.find(row => row.name === body.name && resource !== 'clients' || resource === 'clients' && row.firstName === 'New');
      assert.ok(record);
      assert.equal((await request(`/${resource}/update/${record._id}`, { method: 'PUT', token: editor, body: { ...update, org: new mongoose.Types.ObjectId(), orgs: [] } })).status, 200);
      assert.equal((await request(`/${resource}/id/${record._id}`, { token: editor })).status, 200);
      assert.equal((await request(`/${resource}/${record._id}`, { method: 'DELETE', token: editor })).status, 200);
      assert.equal((await request(`/${resource}/id/${record._id}`, { token: editor })).status, 404);
    }
  });
});

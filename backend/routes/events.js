const router = require('express').Router();
const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { events, clients, services } = require('../models/models');
const { withOrg, asyncRoute: run, fail, found, pick, literal } = require('../lib/helpers');
const fields = ['name', 'description', 'date', 'services', 'address'];
router.use(requireAuth);
const eventFor = (id, req) => events.findOne(withOrg({ _id: id }, req));
const clientFor = (id, req) => clients.findOne(withOrg({ _id: id }, req, 'orgs'));
async function validateServices(body, req) {
  if (body.services === undefined) return;
  if (!Array.isArray(body.services)) fail(400, 'Services must be an array');
  const ids = [...new Set(body.services)];
  if (await services.countDocuments(withOrg({ _id: { $in: ids } }, req)) !== ids.length) fail(404, 'Service not found');
}
router.get('/', run(async (req, res) => res.json(await events.find(withOrg({}, req)).sort({ date: -1 }))));
router.get('/id/:id', run(async (req, res) => res.json(found(await eventFor(req.params.id, req), 'Event'))));
router.get('/search', run(async (req, res) => {
  const filter = {};
  if (req.query.searchBy === 'name') filter.name = literal(req.query.name);
  else if (req.query.searchBy === 'date') {
    const date = new Date(req.query.eventDate);
    if (isNaN(date)) fail(400, 'Invalid event date');
    filter.date = { $gte: date, $lt: new Date(date.getTime() + 86400000) };
  } else fail(400, 'Invalid searchBy');
  res.json(await events.find(withOrg(filter, req)));
}));
router.get('/client/:id', run(async (req, res) => {
  found(await clientFor(req.params.id, req), 'Client');
  res.json(await events.find(withOrg({ attendees: req.params.id }, req)));
}));
router.get('/client/:id/not-registered', run(async (req, res) => {
  found(await clientFor(req.params.id, req), 'Client');
  res.json(await events.find(withOrg({ attendees: { $nin: [req.params.id] } }, req)));
}));
router.get('/attendees/:id', run(async (req, res) => {
  const event = found(await eventFor(req.params.id, req), 'Event');
  res.json(await clients.find(withOrg({ _id: { $in: event.attendees } }, req, 'orgs')));
}));
router.get('/service/:id', run(async (req, res) => {
  found(await services.findOne(withOrg({ _id: req.params.id }, req)), 'Service');
  res.json(await events.find(withOrg({ services: req.params.id }, req)));
}));
router.get('/attendance', run(async (req, res) => {
  const since = new Date(); since.setMonth(since.getMonth() - 2);
  res.json(await events.find(withOrg({ date: { $gte: since } }, req)).sort({ date: 1 }));
}));
router.post('/', requireRole('editor'), run(async (req, res) => {
  await validateServices(req.body, req);
  await events.create({ ...pick(req.body, fields), org: req.user.orgId, attendees: [] });
  res.status(201).json('New event created successfully');
}));
router.put('/update/:id', requireRole('editor'), run(async (req, res) => {
  await validateServices(req.body, req);
  found(await events.findOneAndUpdate(withOrg({ _id: req.params.id }, req), { $set: pick(req.body, fields) }, { runValidators: true }), 'Event');
  res.json('Event updated successfully');
}));
for (const action of ['register', 'deregister']) {
  router.put('/' + action, requireRole('editor'), run(async (req, res) => {
    found(await clientFor(req.query.client, req), 'Client');
    found(await eventFor(req.query.event, req), 'Event');
    const register = action === 'register';
    const result = await events.updateOne(withOrg({ _id: req.query.event }, req), { [register ? '$addToSet' : '$pull']: { attendees: req.query.client } });
    if (!result.matchedCount) fail(404, 'Event not found');
    if (!result.modifiedCount) return res.json({ message: register ? 'Already registered' : 'Not registered' });
    res.json(found(await eventFor(req.query.event, req), 'Event'));
  }));
}
router.delete('/:id', requireRole('editor'), run(async (req, res) => {
  const event = found(await eventFor(req.params.id, req), 'Event');
  if (event.attendees.length) fail(409, 'Event has attendees and cannot be deleted');
  found(await events.findOneAndDelete(withOrg({ _id: req.params.id, attendees: { $size: 0 } }, req)), 'Event');
  res.json('Event deleted successfully');
}));
module.exports = router;

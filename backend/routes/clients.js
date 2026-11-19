const router = require('express').Router();
const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { clients, events } = require('../models/models');
const { withOrg, asyncRoute: run, fail, found, pick, literal } = require('../lib/helpers');
const scope = (filter, req) => withOrg(filter, req, 'orgs');
const fields = ['firstName', 'middleName', 'lastName', 'email', 'phoneNumber', 'address'];
router.use(requireAuth);
router.get('/', run(async (req, res) => res.json(await clients.find(scope({}, req)))));
router.get('/id/:id', run(async (req, res) => res.json(found(await clients.findOne(scope({ _id: req.params.id }, req)), 'Client'))));
router.get('/search', run(async (req, res) => {
  const filter = {};
  if (req.query.searchBy === 'name') {
    filter.firstName = literal(req.query.firstName);
    filter.lastName = literal(req.query.lastName);
  } else if (req.query.searchBy === 'number') filter['phoneNumber.primary'] = literal(req.query.phoneNumber);
  else fail(400, 'Invalid searchBy');
  res.json(await clients.find(scope(filter, req)));
}));
router.get('/byzip', run(async (req, res) => res.json(await clients.aggregate([
  { $match: scope({ 'address.zip': { $exists: true, $nin: ['', null] } }, req) },
  { $group: { _id: '$address.zip', count: { $sum: 1 } } }
]))));
router.post('/', requireRole('editor'), run(async (req, res) => {
  await clients.create({ ...pick(req.body, fields), orgs: [req.user.orgId] });
  res.status(201).json('New client created successfully');
}));
router.put('/update/:id', requireRole('editor'), run(async (req, res) => {
  found(await clients.findOneAndUpdate(scope({ _id: req.params.id }, req), { $set: pick(req.body, fields) }, { runValidators: true }), 'Client');
  res.json('Client updated successfully');
}));
router.delete('/:id', requireRole('editor'), run(async (req, res) => {
  found(await clients.findOne(scope({ _id: req.params.id }, req)), 'Client');
  if (await events.exists(withOrg({ attendees: req.params.id }, req))) fail(409, 'Client is signed up for events and cannot be deleted');
  found(await clients.findOneAndDelete(scope({ _id: req.params.id }, req)), 'Client');
  res.json('Client deleted successfully');
}));
module.exports = router;

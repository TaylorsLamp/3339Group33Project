const router = require('express').Router();
const { requireAuth, requireRole } = require('../auth/authMiddleWare');
const { services, events } = require('../models/models');
const { withOrg, asyncRoute: run, fail, found, pick, literal } = require('../lib/helpers');
const fields = ['name', 'description', 'status'];
router.use(requireAuth);
router.get('/', run(async (req, res) => res.json(await services.find(withOrg({}, req)))));
router.get('/id/:id', run(async (req, res) => res.json(found(await services.findOne(withOrg({ _id: req.params.id }, req)), 'Service'))));
router.get('/search', run(async (req, res) => {
  const field = req.query.searchBy;
  if (!['name', 'description'].includes(field)) fail(400, 'Invalid searchBy');
  res.json(await services.find(withOrg({ [field]: literal(req.query[field]) }, req)));
}));
router.post('/', requireRole('editor'), run(async (req, res) => {
  await services.create({ ...pick(req.body, fields), org: req.user.orgId });
  res.status(201).json('New service created successfully');
}));
router.put('/update/:id', requireRole('editor'), run(async (req, res) => {
  found(await services.findOneAndUpdate(withOrg({ _id: req.params.id }, req), { $set: pick(req.body, fields) }, { runValidators: true }), 'Service');
  res.json('Service updated successfully');
}));
router.delete('/:id', requireRole('editor'), run(async (req, res) => {
  found(await services.findOne(withOrg({ _id: req.params.id }, req)), 'Service');
  if (await events.exists(withOrg({ services: req.params.id }, req))) fail(409, 'Service is being used by events');
  found(await services.findOneAndDelete(withOrg({ _id: req.params.id }, req)), 'Service');
  res.json('Service deleted successfully');
}));
module.exports = router;

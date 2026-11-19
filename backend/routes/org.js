const router = require('express').Router();
const { orgs } = require('../models/models');
const { asyncRoute, found } = require('../lib/helpers');
router.get('/', asyncRoute(async (req, res) => res.json(found(await orgs.findById(process.env.ORG_ID), 'Organization').name)));
module.exports = router;

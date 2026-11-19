const mongoose = require('mongoose');
// Clients retain the template's orgs array; events/services retain org.
const withOrg = (filter, req, field = 'org') => ({ ...filter, [field]: new mongoose.Types.ObjectId(req.user.orgId) });
const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
function fail(status, message) { throw Object.assign(new Error(message), { status }); }
function found(record, label) { if (!record) fail(404, label + ' not found'); return record; }
const pick = (body, fields) => Object.fromEntries(fields.filter(key => Object.hasOwn(body, key)).map(key => [key, body[key]]));
function literal(value = '') {
  if (typeof value !== 'string' || value.length > 200) fail(400, 'Invalid search value');
  return { $regex: value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
}
module.exports = { withOrg, asyncRoute, fail, found, pick, literal };

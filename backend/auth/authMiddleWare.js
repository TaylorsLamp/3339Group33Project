const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
function requireAuth(req, res, next) {
  const match = /^Bearer (\S+)$/.exec(req.get('Authorization') || '');
  try {
    if (!match) throw new Error();
    const user = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!mongoose.isValidObjectId(user.orgId) || !['viewer', 'editor'].includes(user.role)) throw new Error();
    req.user = user;
    next();
  } catch { res.status(401).json({ error: 'Authentication required' }); }
}
function requireRole(role) {
  return (req, res, next) => req.user?.role === role ? next() : res.status(403).json({ error: 'Editor access required' });
}
module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;



module.exports = function requireAdmin(req, res, next) {
  if (req.user && req.user.user_type === 'admin') return next();
  return res.status(403).json({ error: 'Admin only' });
};
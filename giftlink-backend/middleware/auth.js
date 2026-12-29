const jwt = require('jsonwebtoken');

// Requires a valid "Authorization: Bearer <token>" header.
module.exports = function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).user.id;
  } catch {
    return res.status(401).json({ error: 'Your session is invalid or has expired' });
  }
  next();
};

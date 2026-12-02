const jwt = require('jsonwebtoken');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be set in production.');
}

const JWT_SECRET = process.env.JWT_SECRET || 'flipkart_dev_only_jwt_secret';

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireSellerOrAdmin(req, res, next) {
  return requireAuth(req, res, () => {
    const role = (req.user?.role || '').toUpperCase();
    if (role !== 'SELLER' && role !== 'ADMIN') {
      return res.status(403).json({ error: 'Seller or Admin access required' });
    }
    return next();
  });
}

module.exports = { requireAuth, requireSellerOrAdmin, JWT_SECRET };

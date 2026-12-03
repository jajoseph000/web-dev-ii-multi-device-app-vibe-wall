const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'vibewall_dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!process.env.JWT_SECRET) {
  console.warn('[VibeWall] JWT_SECRET is not set in .env, using a development default.');
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(header.slice(7), JWT_SECRET);
  } catch {
    return null;
  }
}

// Route needs a logged-in user
function requireAuth(req, res, next) {
  const payload = readToken(req);
  if (!payload) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  req.user = payload;
  next();
}

// Route works for everyone, but knows the user when a valid token is sent
function optionalAuth(req, res, next) {
  req.user = readToken(req);
  next();
}

module.exports = { signToken, requireAuth, optionalAuth };

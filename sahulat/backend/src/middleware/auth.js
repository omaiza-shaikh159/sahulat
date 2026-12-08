const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });

// Verify the token AND load the user from MongoDB.
// Role and status always come from OUR database, never from the client or the token.
const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Please log in' });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: 'Account not found' });
    if (user.status === 'suspended') return res.status(403).json({ message: 'Your account is suspended.' });
    req.user = user;
    next();
  } catch (e) {
    if (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
    next(e);
  }
};

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You are not allowed to do this.' });

// Providers must be approved by an admin before touching jobs
const requireApprovedProvider = (req, res, next) =>
  req.user.status === 'active' ? next() : res.status(403).json({ message: 'Your provider account is awaiting admin approval.' });

module.exports = { signToken, authenticate, requireRole, requireApprovedProvider };

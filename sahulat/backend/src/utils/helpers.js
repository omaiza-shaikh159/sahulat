const { z } = require('zod');

// wraps async route handlers so errors reach the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

module.exports = { wrap, objectId };

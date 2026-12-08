const router = require('express').Router();
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');
const { wrap } = require('../utils/helpers');

router.use(authenticate);

// Polling endpoint. First call (no "since") just returns the server cursor.
// OWNERSHIP: only the current user's notifications are ever returned.
router.get('/', wrap(async (req, res) => {
  const startedAt = new Date();
  const since = req.query.since ? new Date(req.query.since) : null;
  if (!since || Number.isNaN(since.getTime())) return res.json({ items: [], now: startedAt.toISOString() });
  const items = await Notification.find({ user: req.user._id, createdAt: { $gt: since } }).sort({ createdAt: 1 }).limit(20);
  res.json({ items, now: (items.length ? items[items.length - 1].createdAt : startedAt).toISOString() });
}));

module.exports = router;

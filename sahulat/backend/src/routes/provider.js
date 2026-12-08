const router = require('express').Router();
const { z } = require('zod');
const Booking = require('../models/Booking');
const { authenticate, requireRole, requireApprovedProvider } = require('../middleware/auth');
const { wrap, objectId } = require('../utils/helpers');
const { notifyUser } = require('../utils/notify');

router.use(authenticate, requireRole('provider'), requireApprovedProvider);

// Only open jobs in the provider's own categories
router.get('/jobs/available', wrap(async (req, res) => {
  const jobs = await Booking.find({ status: 'pending', provider: null, category: { $in: req.user.categories } })
    .populate('customer', 'name city')
    .sort({ scheduledAt: 1 });
  res.json(jobs);
}));

// OWNERSHIP: a provider sees only jobs assigned to them
router.get('/jobs/mine', wrap(async (req, res) => {
  const jobs = await Booking.find({ provider: req.user._id })
    .populate('customer', 'name phone')
    .sort({ updatedAt: -1 });
  res.json(jobs);
}));

// Atomic accept: two providers can never take the same job
router.patch('/jobs/:id/accept', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const job = await Booking.findOneAndUpdate(
    { _id: id, status: 'pending', provider: null, category: { $in: req.user.categories } },
    { provider: req.user._id, status: 'accepted' },
    { new: true }
  );
  if (!job) return res.status(409).json({ message: 'Job is no longer available' });
  notifyUser(job.customer, `${req.user.name} accepted your "${job.serviceName}" booking`);
  res.json(job);
}));

const REQUIRED_CURRENT = { in_progress: 'accepted', completed: 'in_progress' }; // target -> required current status

router.patch('/jobs/:id/status', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['in_progress', 'completed']) }).parse(req.body);
  const job = await Booking.findOneAndUpdate(
    { _id: id, provider: req.user._id, status: REQUIRED_CURRENT[status] },
    { status },
    { new: true }
  );
  if (!job) return res.status(409).json({ message: 'Invalid status change for this job' });
  notifyUser(job.customer, `Your "${job.serviceName}" booking is now ${status.replace('_', ' ')}`);
  res.json(job);
}));

module.exports = router;

const router = require('express').Router();
const { z } = require('zod');
const User = require('../models/User');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const { authenticate, requireRole } = require('../middleware/auth');
const { wrap, objectId } = require('../utils/helpers');
const { notifyUser } = require('../utils/notify');

router.use(authenticate, requireRole('admin'));

router.get('/stats', wrap(async (req, res) => {
  const [customers, providers, pendingProviders, bookings, byStatus, revenue] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'provider', status: 'active' }),
    User.countDocuments({ role: 'provider', status: 'pending' }),
    Booking.countDocuments(),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$price' } } }]),
  ]);
  res.json({
    customers,
    providers,
    pendingProviders,
    bookings,
    revenue: revenue[0]?.total || 0,
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
  });
}));

router.get('/users', wrap(async (req, res) => {
  const role = z.enum(['customer', 'provider', 'admin']).optional().parse(req.query.role);
  res.json(await User.find(role ? { role } : {}).sort({ createdAt: -1 }).limit(300));
}));

router.patch('/users/:id/status', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const { status } = z.object({ status: z.enum(['active', 'suspended']) }).parse(req.body);
  // admin accounts cannot be modified through the API
  const user = await User.findOneAndUpdate({ _id: id, role: { $ne: 'admin' } }, { status }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  notifyUser(user._id, status === 'active' ? 'Your account is active' : 'Your account was suspended');
  res.json(user);
}));

router.get('/bookings', wrap(async (req, res) => {
  res.json(await Booking.find().populate('customer', 'name').populate('provider', 'name').sort({ createdAt: -1 }).limit(300));
}));

router.patch('/bookings/:id/cancel', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const b = await Booking.findOneAndUpdate(
    { _id: id, status: { $in: ['pending', 'accepted', 'in_progress'] } },
    { status: 'cancelled' },
    { new: true }
  );
  if (!b) return res.status(404).json({ message: 'Booking not found or already closed' });
  notifyUser(b.customer, `Your "${b.serviceName}" booking was cancelled by admin`);
  if (b.provider) notifyUser(b.provider, `Job "${b.serviceName}" was cancelled by admin`);
  res.json(b);
}));

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(80),
  category: z.enum(['home', 'health']),
  description: z.string().trim().max(300).optional(),
  price: z.number().min(0).max(1000000),
  icon: z.string().trim().max(8).optional(),
  active: z.boolean().optional(),
});

router.get('/services', wrap(async (req, res) => res.json(await Service.find().sort({ category: 1, name: 1 }))));

router.post('/services', wrap(async (req, res) => {
  res.status(201).json(await Service.create(serviceSchema.parse(req.body)));
}));

router.patch('/services/:id', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const data = serviceSchema.partial().parse(req.body);
  const s = await Service.findByIdAndUpdate(id, data, { new: true });
  if (!s) return res.status(404).json({ message: 'Service not found' });
  res.json(s);
}));

module.exports = router;

const router = require('express').Router();
const { z } = require('zod');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { authenticate, requireRole } = require('../middleware/auth');
const { wrap, objectId } = require('../utils/helpers');
const { notifyUser } = require('../utils/notify');

router.use(authenticate, requireRole('customer'));

const createSchema = z.object({
  serviceId: objectId,
  address: z.string().trim().min(5).max(200),
  scheduledAt: z.coerce.date().refine((d) => d.getTime() > Date.now(), 'Choose a future date and time'),
  notes: z.string().trim().max(500).optional(),
});

router.post('/', wrap(async (req, res) => {
  const data = createSchema.parse(req.body);
  const service = await Service.findOne({ _id: data.serviceId, active: true });
  if (!service) return res.status(404).json({ message: 'Service not found' });
  const booking = await Booking.create({
    customer: req.user._id,
    service: service._id,
    serviceName: service.name,
    category: service.category,
    price: service.price, // the server decides the price
    address: data.address,
    notes: data.notes,
    scheduledAt: data.scheduledAt,
  });
  res.status(201).json(booking);
}));

// OWNERSHIP: always filter by customer = current user
router.get('/mine', wrap(async (req, res) => {
  const list = await Booking.find({ customer: req.user._id })
    .populate('provider', 'name phone')
    .sort({ createdAt: -1 });
  res.json(list);
}));

router.patch('/:id/cancel', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const booking = await Booking.findOneAndUpdate(
    { _id: id, customer: req.user._id, status: { $in: ['pending', 'accepted'] } },
    { status: 'cancelled' },
    { new: true }
  );
  if (!booking) return res.status(404).json({ message: 'Booking not found or can no longer be cancelled' });
  if (booking.provider) notifyUser(booking.provider, `Job "${booking.serviceName}" was cancelled by the customer`);
  res.json(booking);
}));

const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), review: z.string().trim().max(300).optional() });

router.post('/:id/review', wrap(async (req, res) => {
  const id = objectId.parse(req.params.id);
  const data = reviewSchema.parse(req.body);
  const booking = await Booking.findOneAndUpdate(
    { _id: id, customer: req.user._id, status: 'completed', rating: { $exists: false } },
    { rating: data.rating, review: data.review },
    { new: true }
  );
  if (!booking) return res.status(404).json({ message: 'Booking not found or already reviewed' });
  res.json(booking);
}));

module.exports = router;

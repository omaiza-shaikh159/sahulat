const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const { authenticate, signToken } = require('../middleware/auth');
const { wrap } = require('../utils/helpers');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  phone: z.string().trim().max(20).optional(),
  city: z.string().trim().max(60).optional(),
  role: z.enum(['customer', 'provider']), // admin can NEVER be self-assigned
  categories: z.array(z.enum(['home', 'health'])).max(2).optional(),
});

const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(72) });

router.post('/register', wrap(async (req, res) => {
  const data = registerSchema.parse(req.body);
  if (data.role === 'provider' && !data.categories?.length) {
    return res.status(400).json({ message: 'Providers must choose at least one category.' });
  }
  if (await User.exists({ email: data.email })) return res.status(409).json({ message: 'This email is already registered.' });
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash: await bcrypt.hash(data.password, 10),
    phone: data.phone,
    city: data.city,
    role: data.role,
    status: data.role === 'provider' ? 'pending' : 'active',
    categories: data.role === 'provider' ? data.categories : [],
  });
  const safe = await User.findById(user._id); // excludes passwordHash
  res.status(201).json({ token: signToken(user), user: safe });
}));

const DUMMY_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.c1Jh1rQ3g2dZ0b6Z5q3rXG1nF1Wm';

router.post('/login', wrap(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH); // same work whether or not the user exists
  if (!user || !ok) return res.status(401).json({ message: 'Wrong email or password' });
  if (user.status === 'suspended') return res.status(403).json({ message: 'Your account is suspended.' });
  const safe = await User.findById(user._id);
  res.json({ token: signToken(user), user: safe });
}));

router.get('/me', authenticate, (req, res) => res.json(req.user));

module.exports = router;

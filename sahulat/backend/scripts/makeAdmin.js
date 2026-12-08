// Usage: npm run make-admin -- you@example.com
// The user must already have registered once. This is the ONLY way to create an admin.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

(async () => {
  const email = (process.argv[2] || '').toLowerCase();
  if (!email) return console.log('Usage: npm run make-admin -- email@example.com');
  await mongoose.connect(process.env.MONGO_URI);
  const u = await User.findOneAndUpdate({ email }, { role: 'admin', status: 'active', categories: [] }, { new: true });
  console.log(u ? `${u.email} is now an admin` : 'No user with that email. Register first.');
  await mongoose.disconnect();
})();

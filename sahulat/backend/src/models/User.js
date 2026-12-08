const { Schema, model } = require('mongoose');

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false }, // never returned by queries unless asked
    phone: { type: String, trim: true, maxlength: 20 },
    city: { type: String, trim: true, maxlength: 60 },
    role: { type: String, enum: ['customer', 'provider', 'admin'], default: 'customer' },
    // providers start as "pending" until an admin approves them
    status: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' },
    categories: [{ type: String, enum: ['home', 'health'] }], // provider skills
  },
  { timestamps: true }
);

module.exports = model('User', userSchema);

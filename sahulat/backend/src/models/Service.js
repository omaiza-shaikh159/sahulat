const { Schema, model } = require('mongoose');

const serviceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: ['home', 'health'], required: true },
    description: { type: String, trim: true, maxlength: 300 },
    price: { type: Number, required: true, min: 0 },
    icon: { type: String, default: '🛠️' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = model('Service', serviceSchema);

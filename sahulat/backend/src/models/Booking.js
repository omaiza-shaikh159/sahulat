const { Schema, model } = require('mongoose');

const bookingSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    serviceName: String,
    category: { type: String, enum: ['home', 'health'], required: true },
    price: { type: Number, required: true }, // always copied from Service on the server
    address: { type: String, required: true, trim: true, maxlength: 200 },
    notes: { type: String, trim: true, maxlength: 500 },
    scheduledAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    rating: { type: Number, min: 1, max: 5 },
    review: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

module.exports = model('Booking', bookingSchema);

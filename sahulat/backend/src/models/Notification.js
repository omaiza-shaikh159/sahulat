const { Schema, model } = require('mongoose');

const notificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, maxlength: 200 },
  createdAt: { type: Date, default: Date.now, index: true, expires: 60 * 60 * 24 * 7 }, // auto-delete after 7 days
});

module.exports = model('Notification', notificationSchema);

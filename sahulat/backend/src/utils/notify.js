const Notification = require('../models/Notification');

// Stores a notification in MongoDB. The frontend polls /api/notifications to receive them in near real time.
const notifyUser = (userId, message) =>
  Notification.create({ user: userId, message }).catch((e) => console.error('notify failed', e.message));

module.exports = { notifyUser };

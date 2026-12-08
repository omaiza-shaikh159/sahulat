const mongoose = require('mongoose');
const cache = global._sahulatMongo || (global._sahulatMongo = { conn: null, promise: null });

module.exports = async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGO_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  }
  cache.conn = await cache.promise;
  return cache.conn;
};

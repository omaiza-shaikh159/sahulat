require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('./src/models/Service');
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const r = await Service.updateOne({ name: /Nurse/i }, { category: 'health' });
  console.log('Updated:', r);
  const all = await Service.find({});
  console.log(all.map(s => s.name + ' | ' + s.category));
  await mongoose.disconnect();
})();
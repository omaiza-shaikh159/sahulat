require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('../src/models/Service');

const services = [
  { name: 'AC Repair & Service', category: 'home', icon: '❄️', price: 2500, description: 'Gas refill, cleaning and repair by trained technicians.' },
  { name: 'Plumbing', category: 'home', icon: '🚰', price: 1500, description: 'Leaks, taps, geysers and pipe fittings fixed fast.' },
  { name: 'Electrician', category: 'home', icon: '💡', price: 1200, description: 'Wiring, switches, fans and safe electrical repairs.' },
  { name: 'Deep Home Cleaning', category: 'home', icon: '🧹', price: 6000, description: 'Complete top-to-bottom cleaning for your home.' },
  { name: 'Carpenter', category: 'home', icon: '🪚', price: 2000, description: 'Furniture repair, doors, cabinets and custom work.' },
  { name: 'Doctor Home Visit', category: 'health', icon: '🩺', price: 3000, description: 'Licensed doctor checks you at home.' },
  { name: 'Nurse Care', category: 'health', icon: '💉', price: 2000, description: 'Injections, IV drips, dressings and patient care.' },
  { name: 'Physiotherapy', category: 'health', icon: '🏃', price: 2500, description: 'Personal physiotherapy sessions at your doorstep.' },
  { name: 'Lab Sample Collection', category: 'health', icon: '🧪', price: 800, description: 'Blood and lab samples collected from home.' },
  { name: 'Elderly Care', category: 'health', icon: '🧓', price: 3500, description: 'Trained caregivers for elderly family members.' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Service.deleteMany({});
  await Service.insertMany(services);
  console.log(`Seeded ${services.length} services`);
  await mongoose.disconnect();
})();

require('dotenv').config();
const mongoose = require('mongoose');
const Room = require('../models/Room');

const rooms = [
  { name: 'Private Office', capacity: 2 },
  { name: 'Meeting Room A', capacity: 6 },
  { name: 'Meeting Room B', capacity: 8 },
  { name: 'Conference Room', capacity: 14 },
  { name: 'Training Room', capacity: 30 },
];

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const room of rooms) {
      await Room.updateOne({ name: room.name }, room, { upsert: true });
    }
    console.log('Rooms ready');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Seed script error:', error.message);
    process.exit(1);
  }
}

main();
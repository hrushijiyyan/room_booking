const mongoose = require('mongoose');
require('dotenv').config();

const Room = require('../models/Room');

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const roomNames = [
      'Conference Room',
      'Training Room',
      'Private Office',
      'Meeting Room A',
      'Meeting Room B'
    ];

    for (const name of roomNames) {
      await Room.updateOne(
        { name },
        { name },
        { upsert: true }
      );
      console.log(`Ensured room "${name}" exists`);
    }

    await mongoose.disconnect();
    console.log('Seed script completed successfully');
  } catch (error) {
    console.error('Seed script error:', error);
    process.exit(1);
  }
}

main();
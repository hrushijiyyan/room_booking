const mongoose = require('mongoose');
const User = require('./User');
const Room = require('./Room');

const bookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
});

// Ensure no overlapping bookings for the same room
bookingSchema.index({ room: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
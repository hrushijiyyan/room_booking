const Room = require('../models/Room');
const Booking = require('../models/Booking');
const SLOT = 30 * 60 * 1000;

async function listRooms(req, res) {
  res.json(await Room.find().sort('name'));
}

async function availability(req, res) {
  const from = new Date(req.query.from);
  if (isNaN(from) || from.getTime() % SLOT !== 0) {
    return res.status(400).json({ message: 'Invalid date' });
  }
  const to = new Date(from.getTime() + 48 * SLOT);
  const booked = await Booking.find({ room: req.params.roomId, startTime: { $gte: from, $lt: to } });
  const taken = new Set(booked.map((b) => b.startTime.getTime()));
  const slots = Array.from({ length: 48 }, (_, i) => {
    const time = from.getTime() + i * SLOT;
    return { startTime: new Date(time), available: !taken.has(time) && time > Date.now() };
  });
  res.json(slots);
}

async function createBooking(req, res) {
  const { roomId, startTime } = req.body || {};
  const start = new Date(startTime);
  if (isNaN(start) || start.getTime() % SLOT !== 0 || start.getTime() <= Date.now()) {
    return res.status(400).json({ message: 'Choose a future time on the hour or half hour' });
  }
  if (!(await Room.findById(roomId))) return res.status(404).json({ message: 'Room not found' });
  try {
    const booking = await Booking.create({
      room: roomId, user: req.userId, startTime: start, endTime: new Date(start.getTime() + SLOT),
    });
    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'That slot is already booked' });
    throw err;
  }
}

async function myBookings(req, res) {
  const list = await Booking.find({ user: req.userId, endTime: { $gt: new Date() } })
    .populate('room', 'name').sort('startTime');
  res.json(list);
}

async function cancelBooking(req, res) {
  const deleted = await Booking.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!deleted) return res.status(404).json({ message: 'Booking not found' });
  res.status(204).end();
}

async function history(req, res) {
  const list = await Booking.find({ user: req.userId, endTime: { $lte: new Date() } })
    .populate('room', 'name').sort('-startTime');
  res.json(list);
}

module.exports = { listRooms, availability, createBooking, myBookings, cancelBooking, history };
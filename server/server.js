require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/bookings'));

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    const message = err.keyValue?.email ? 'Email already registered' : 'Duplicate value';
    return res.status(409).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.status === 400) return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

async function start() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing');
  await mongoose.connect(process.env.MONGO_URI);
  await require('./models/Booking').init(); // unique index is ready before requests arrive
  console.log('MongoDB connected');
  app.listen(process.env.PORT, () => console.log('Server running'));
}

start().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/bookingController');
router.get('/bookings/history', auth, c.history);
router.get('/rooms', auth, c.listRooms);
router.get('/rooms/:roomId/availability', auth, c.availability);
router.post('/bookings', auth, c.createBooking);
router.get('/bookings/mine', auth, c.myBookings);
router.delete('/bookings/:id', auth, c.cancelBooking);

module.exports = router;
const express = require('express');
const router = express.Router();
const { getStaff, addStaff, markAttendance } = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getStaff);
router.post('/', protect, authorize('admin'), addStaff);
router.post('/:id/attendance', protect, authorize('admin'), markAttendance);

module.exports = router;

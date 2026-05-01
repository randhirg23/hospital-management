const express = require('express');
const router = express.Router();
const { getBeds, addBed, updateBedStatus } = require('../controllers/bedController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin', 'doctor'), getBeds);
router.post('/', protect, authorize('admin'), addBed);
router.put('/:id', protect, authorize('admin', 'doctor'), updateBedStatus);

module.exports = router;

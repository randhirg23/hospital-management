const express = require('express');
const router = express.Router();
const {
  createBill,
  getBills,
  updateBillStatus
} = require('../controllers/billingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('admin', 'doctor'), createBill);
router.get('/', protect, getBills);
router.put('/:id/status', protect, authorize('admin'), updateBillStatus);

module.exports = router;

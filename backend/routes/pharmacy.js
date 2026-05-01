const express = require('express');
const router = express.Router();
const { addMedicine, getMedicines, updateStock } = require('../controllers/pharmacyController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('admin'), addMedicine);
router.get('/', protect, getMedicines);
router.put('/:id/stock', protect, authorize('admin'), updateStock);

module.exports = router;

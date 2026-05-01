const express = require('express');
const router = express.Router();
const { addInsurance, getInsurance } = require('../controllers/insuranceController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), addInsurance);
router.get('/', protect, getInsurance);

module.exports = router;

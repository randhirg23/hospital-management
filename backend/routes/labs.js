const express = require('express');
const router = express.Router();
const { requestHomeSample, getRequests } = require('../controllers/labController');
const { protect, authorize } = require('../middleware/auth');

router.post('/request', protect, authorize('patient'), requestHomeSample);
router.get('/request', protect, getRequests);

module.exports = router;

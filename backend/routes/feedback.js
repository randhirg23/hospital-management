const express = require('express');
const router = express.Router();
const { submitFeedback, getFeedbacks } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), submitFeedback);
router.get('/', protect, getFeedbacks);

module.exports = router;

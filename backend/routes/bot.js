const express = require('express');
const router = express.Router();
const { getBotResponse, getRules, createRule, deleteRule } = require('../controllers/botController');
const { protect, authorize } = require('../middleware/auth');

router.post('/chat', getBotResponse);

// Admin Training Routes
router.get('/rules', protect, authorize('admin'), getRules);
router.post('/rules', protect, authorize('admin'), createRule);
router.delete('/rules/:id', protect, authorize('admin'), deleteRule);

module.exports = router;

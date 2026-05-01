const express = require('express');
const router = express.Router();
const { addFamilyMember, getFamilyMembers } = require('../controllers/familyController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), addFamilyMember);
router.get('/', protect, authorize('patient'), getFamilyMembers);

module.exports = router;

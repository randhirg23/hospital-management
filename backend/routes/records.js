const express = require('express');
const router = express.Router();
const {
  getPatientRecord,
  updatePatientInfo,
  addPrescription
} = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/auth');

router.get('/:patientId', protect, getPatientRecord);
router.put('/:patientId/info', protect, updatePatientInfo);
router.post('/:patientId/prescriptions', protect, authorize('doctor'), addPrescription);

module.exports = router;

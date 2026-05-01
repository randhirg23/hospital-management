const express = require('express');
const router = express.Router();
const Wearable = require('../models/Wearable');
const { protect, authorize } = require('../middleware/auth');

// @desc    Sync mock wearable data
// @route   POST /api/wearables/sync
// @access  Private (Patient)
router.post('/sync', protect, authorize('patient'), async (req, res) => {
  try {
    let wearable = await Wearable.findOne({ patient: req.user._id });
    
    // Generate mock health data simulating a sync
    const mockHeartRate = Math.floor(Math.random() * (110 - 60 + 1)) + 60; // 60-110 bpm
    const mockSteps = Math.floor(Math.random() * (15000 - 2000 + 1)) + 2000; // 2k-15k steps
    const mockOxygen = Math.floor(Math.random() * (100 - 95 + 1)) + 95; // 95-100%

    if (wearable) {
      wearable.heartRate = mockHeartRate;
      wearable.steps = mockSteps;
      wearable.bloodOxygen = mockOxygen;
      wearable.lastSync = Date.now();
      await wearable.save();
    } else {
      wearable = await Wearable.create({
        patient: req.user._id,
        device: 'Apple Health',
        heartRate: mockHeartRate,
        steps: mockSteps,
        bloodOxygen: mockOxygen
      });
    }

    res.status(200).json(wearable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get wearable data
// @route   GET /api/wearables
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const wearable = await Wearable.findOne({ patient: req.user._id });
    res.status(200).json(wearable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

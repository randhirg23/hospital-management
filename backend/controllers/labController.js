const LabRequest = require('../models/LabRequest');

// @desc    Submit home sample request
// @route   POST /api/labs/request
// @access  Private (Patient)
const requestHomeSample = async (req, res) => {
  try {
    const { testType, address, date } = req.body;
    
    const request = await LabRequest.create({
      patient: req.user._id,
      testType,
      address,
      date
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user requests
// @route   GET /api/labs/request
// @access  Private
const getRequests = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      filter.patient = req.user._id;
    }
    const requests = await LabRequest.find(filter).populate('patient', 'name email phone').sort({ date: 1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { requestHomeSample, getRequests };

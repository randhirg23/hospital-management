const Insurance = require('../models/Insurance');

// @desc    Add or update insurance details
// @route   POST /api/insurance
// @access  Private (Patient)
const addInsurance = async (req, res) => {
  try {
    const { provider, policyNumber, groupNumber, expirationDate } = req.body;
    let insurance = await Insurance.findOne({ patient: req.user._id });
    
    if (insurance) {
      insurance.provider = provider;
      insurance.policyNumber = policyNumber;
      insurance.groupNumber = groupNumber;
      insurance.expirationDate = expirationDate;
      await insurance.save();
    } else {
      insurance = await Insurance.create({
        patient: req.user._id,
        provider,
        policyNumber,
        groupNumber,
        expirationDate,
        status: 'active'
      });
    }

    res.status(200).json(insurance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user insurance
// @route   GET /api/insurance
// @access  Private
const getInsurance = async (req, res) => {
  try {
    const insurance = await Insurance.findOne({ patient: req.user._id });
    if (!insurance) return res.status(404).json({ message: 'No active insurance policy found' });
    res.json(insurance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addInsurance, getInsurance };

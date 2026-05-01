const FamilyMember = require('../models/FamilyMember');

// @desc    Add family member
// @route   POST /api/family
// @access  Private (Patient)
const addFamilyMember = async (req, res) => {
  try {
    const { name, relation, age, gender, medicalHistory } = req.body;
    const member = await FamilyMember.create({
      patient: req.user._id,
      name, relation, age, gender, medicalHistory
    });
    res.status(201).json(member);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get family members
// @route   GET /api/family
// @access  Private (Patient)
const getFamilyMembers = async (req, res) => {
  try {
    const members = await FamilyMember.find({ patient: req.user._id });
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addFamilyMember, getFamilyMembers };

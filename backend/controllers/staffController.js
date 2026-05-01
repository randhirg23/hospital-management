const Staff = require('../models/Staff');

// @desc    Get all staff
// @route   GET /api/staff
// @access  Private (Admin)
const getStaff = async (req, res) => {
  try {
    const staff = await Staff.find().sort({ name: 1 });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new staff member
// @route   POST /api/staff
// @access  Private (Admin)
const addStaff = async (req, res) => {
  try {
    const { name, role, department, shift, baseSalary } = req.body;
    const staff = await Staff.create({ name, role, department, shift, baseSalary });
    res.status(201).json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark attendance for a staff member
// @route   POST /api/staff/:id/attendance
// @access  Private (Admin)
const markAttendance = async (req, res) => {
  try {
    const { status } = req.body; // 'Present', 'Absent', etc
    const staff = await Staff.findById(req.params.id);
    
    if (!staff) return res.status(404).json({ message: 'Staff member not found' });
    
    // Simplistic: Push new attendance object
    staff.attendance.push({ date: new Date(), status: status || 'Present' });
    await staff.save();
    
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStaff, addStaff, markAttendance };

const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Billing = require('../models/Billing');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getStats = async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    
    // Appointments breakdown
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalAppointments = await Appointment.countDocuments();
    const emergencyCases = await Appointment.countDocuments({ priority: 'emergency' });
    
    // Revenue logic
    // Sum of all paid bills
    const paidBills = await Billing.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = paidBills.length > 0 ? paidBills[0].totalRevenue : 0;

    const pendingBillsCount = await Billing.countDocuments({ status: 'pending' });

    res.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      emergencyCases,
      totalRevenue,
      pendingBillsCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStats,
};

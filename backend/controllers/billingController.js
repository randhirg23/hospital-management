const Billing = require('../models/Billing');
const Appointment = require('../models/Appointment');

// @desc    Create a bill
// @route   POST /api/billing
// @access  Private (Admin or Doctor)
const createBill = async (req, res) => {
  try {
    const { patient, appointment, amount, details } = req.body;

    const bill = await Billing.create({
      patient,
      appointment,
      amount,
      details,
    });

    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all bills or filter by patient
// @route   GET /api/billing
// @access  Private
const getBills = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      filter.patient = req.user._id;
    } else if (req.query.patient) {
      filter.patient = req.query.patient;
    }

    const bills = await Billing.find(filter)
      .populate('patient', 'name email')
      .sort({ date: -1 });

    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update bill status
// @route   PUT /api/billing/:id/status
// @access  Private (Admin)
const updateBillStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bill = await Billing.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    bill.status = status;
    await bill.save();

    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBill,
  getBills,
  updateBillStatus
};

const Feedback = require('../models/Feedback');
const Appointment = require('../models/Appointment');

// @desc    Submit feedback
// @route   POST /api/feedback
// @access  Private (Patient)
const submitFeedback = async (req, res) => {
  try {
    const { appointmentId, rating, review } = req.body;
    
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    
    // Create feedback
    const feedback = await Feedback.create({
      patient: req.user._id,
      doctor: appointment.doctor,
      appointment: appointmentId,
      rating,
      review
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feedbacks for a doctor or all
// @route   GET /api/feedback
// @access  Private
const getFeedbacks = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'doctor') {
      filter.doctor = req.user._id;
    }
    const feedbacks = await Feedback.find(filter).populate('patient', 'name').sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitFeedback, getFeedbacks };

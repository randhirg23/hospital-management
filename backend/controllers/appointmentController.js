const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private (Patient only)
const createAppointment = async (req, res) => {
  try {
    const { doctor, date, time, reason, notes, type, priority } = req.body;

    // Check if doctor exists and is a doctor
    const doctorUser = await User.findById(doctor);
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(400).json({ message: 'Invalid doctor' });
    }

    // Basic estimated wait time: 0 for emergency, 30 for normal
    let estimatedWaitTime = 30;
    if (priority === 'emergency') {
      estimatedWaitTime = 0;
    } else if (priority === 'high') {
      estimatedWaitTime = 15;
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor,
      date,
      time,
      reason,
      notes,
      type: type || 'routine',
      priority: priority || 'normal',
      estimatedWaitTime,
      status: 'pending',
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email phone specialization');

    res.status(201).json(populatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's appointments
// @route   GET /api/appointments
// @access  Private
const getUserAppointments = async (req, res) => {
  try {
    let appointments;

    if (req.user.role === 'patient') {
      appointments = await Appointment.find({ patient: req.user._id })
        .populate('doctor', 'name email phone specialization')
        .sort({ date: -1 });
    } else if (req.user.role === 'doctor') {
      appointments = await Appointment.find({ doctor: req.user._id })
        .populate('patient', 'name email phone')
        .sort({ date: -1 });
    }

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email phone specialization');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if user owns this appointment
    if (
      appointment.patient.toString() !== req.user._id.toString() &&
      appointment.doctor.toString() !== req.user._id.toString()
    ) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private (Patient only)
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if patient owns this appointment
    if (appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    // Only allow updates if appointment is pending
    if (appointment.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot update confirmed or completed appointments' });
    }

    const { date, time, reason, notes } = req.body;

    appointment.date = date || appointment.date;
    appointment.time = time || appointment.time;
    appointment.reason = reason || appointment.reason;
    appointment.notes = notes || appointment.notes;

    await appointment.save();

    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email phone specialization');

    res.json(updatedAppointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private (Patient only)
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Check if patient owns this appointment
    if (appointment.patient.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ message: 'Appointment cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get queue status for an appointment
// @route   GET /api/appointments/:id/queue
// @access  Private
const getQueueStatus = async (req, res) => {
  try {
    const targetAppointment = await Appointment.findById(req.params.id);

    if (!targetAppointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (targetAppointment.status === 'completed' || targetAppointment.status === 'cancelled') {
      return res.json({ patientsAhead: 0, waitTime: 0, currentQueueNo: 0 });
    }

    // Define priority weights for sorting
    const priorityWeight = { 'emergency': 1, 'high': 2, 'normal': 3 };

    // Fetch all pending/confirmed appointments for the exact same date and doctor
    // We assume 'date' is stored correctly so we match exact Date object or string
    let todayAppointments = await Appointment.find({
      doctor: targetAppointment.doctor,
      date: targetAppointment.date,
      status: { $in: ['pending', 'confirmed'] }
    });

    // Sort the appointments
    // 1. By Priority
    // 2. By Time (using createdAt as tie-breaker if time string is complex, or just use time strings)
    todayAppointments.sort((a, b) => {
      const pA = priorityWeight[a.priority] || 3;
      const pB = priorityWeight[b.priority] || 3;
      if (pA !== pB) return pA - pB;
      // if priority same, sort by time string "HH:MM"
      if (a.time !== b.time) return a.time.localeCompare(b.time);
      return a.createdAt - b.createdAt; 
    });

    // Find the current user's index in the queue
    let index = todayAppointments.findIndex(app => app._id.toString() === targetAppointment._id.toString());
    
    // If not found (shouldn't happen for valid pending ones), default to end
    if (index === -1) index = todayAppointments.length;

    // Calculate sum of estimated Wait Times for all patients AHEAD of target
    let totalWaitTime = 0;
    for (let i = 0; i < index; i++) {
        totalWaitTime += (todayAppointments[i].estimatedWaitTime || 30);
    }

    // Wait time cannot naturally be exactly 0 unless they are next and the doctor is ready, 
    // but we add target's own estimatedWaitTime as the total wait window if we want. 
    // Actually "wait time" means time until they see the doctor, so totalWaitTime is correct.
    
    res.json({
      patientsAhead: index,
      waitTime: totalWaitTime,
      currentStatus: targetAppointment.status,
      yourPriority: targetAppointment.priority
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createAppointment,
  getUserAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  getQueueStatus,
};

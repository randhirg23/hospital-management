const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
    enum: ['Nurse', 'Receptionist', 'Technician', 'Janitor', 'Security', 'Other'],
  },
  department: {
    type: String,
    required: true,
  },
  shift: {
    type: String,
    enum: ['Morning', 'Evening', 'Night'],
    default: 'Morning'
  },
  baseSalary: {
    type: Number,
    required: true,
  },
  attendance: [{
    date: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Half-Day', 'Leave'],
      default: 'Present'
    }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);

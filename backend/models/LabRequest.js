const mongoose = require('mongoose');

const labRequestSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  testType: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'collected', 'completed', 'cancelled'],
    default: 'pending'
  },
  assignedTechnician: {
    type: String, // could be a ref if technicians were a user role
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('LabRequest', labRequestSchema);

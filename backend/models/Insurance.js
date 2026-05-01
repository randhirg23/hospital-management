const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  provider: {
    type: String,
    required: true,
  },
  policyNumber: {
    type: String,
    required: true,
  },
  groupNumber: {
    type: String,
  },
  expirationDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'verifying'],
    default: 'verifying'
  }
}, { timestamps: true });

module.exports = mongoose.model('Insurance', insuranceSchema);

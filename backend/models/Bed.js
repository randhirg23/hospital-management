const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  ward: {
    type: String,
    required: true,
    enum: ['ICU', 'General', 'Maternity', 'Pediatrics', 'Emergency']
  },
  bedNumber: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  admissionDate: {
    type: Date,
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Bed', bedSchema);

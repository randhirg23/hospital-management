const mongoose = require('mongoose');

const patientRecordSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  allergies: [{
    type: String,
  }],
  chronicDiseases: [{
    type: String,
  }],
  vaccinations: [{
    name: String,
    date: Date,
  }],
  prescriptions: [{
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    medicines: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
    }],
    notes: String,
  }],
  labReports: [{
    title: String,
    date: {
      type: Date,
      default: Date.now,
    },
    fileUrl: String, 
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    results: String,
  }]
}, {
  timestamps: true,
});

module.exports = mongoose.model('PatientRecord', patientRecordSchema);

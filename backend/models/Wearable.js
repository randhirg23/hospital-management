const mongoose = require('mongoose');

const wearableSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  device: {
    type: String,
    default: 'Apple Watch' // Or 'Fitbit', 'Garmin'
  },
  heartRate: {
    type: Number,
  },
  steps: {
    type: Number,
  },
  bloodOxygen: {
    type: Number,
  },
  lastSync: {
    type: Date,
    default: Date.now,
  }
}, { timestamps: true });

module.exports = mongoose.model('Wearable', wearableSchema);

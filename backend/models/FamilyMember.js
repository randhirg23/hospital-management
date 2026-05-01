const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  relation: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
  },
  medicalHistory: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('FamilyMember', familyMemberSchema);

const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String, 
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
  price: {
    type: Number,
    required: true,
  },
  expiryDate: {
    type: Date,
  },
  lowStockAlert: {
    type: Number,
    default: 10,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Medicine', medicineSchema);

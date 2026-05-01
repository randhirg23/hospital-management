const Medicine = require('../models/Medicine');

// @desc    Add new medicine
// @route   POST /api/pharmacy
// @access  Private (Admin)
const addMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all medicines
// @route   GET /api/pharmacy
// @access  Private
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ name: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update medicine stock
// @route   PUT /api/pharmacy/:id/stock
// @access  Private (Admin)
const updateStock = async (req, res) => {
  try {
    const med = await Medicine.findById(req.params.id);
    if (!med) return res.status(404).json({ message: 'Medicine not found' });

    med.stock = req.body.stock;
    await med.save();
    res.json(med);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addMedicine, getMedicines, updateStock };

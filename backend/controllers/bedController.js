const Bed = require('../models/Bed');

// @desc    Get all beds grouped by ward
// @route   GET /api/beds
// @access  Private (Admin/Doctor)
const getBeds = async (req, res) => {
  try {
    const beds = await Bed.find().populate('patient', 'name email phone').sort({ bedNumber: 1 });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new bed
// @route   POST /api/beds
// @access  Private (Admin)
const addBed = async (req, res) => {
  try {
    const { ward, bedNumber } = req.body;
    const bed = await Bed.create({ ward, bedNumber });
    res.status(201).json(bed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update bed status / Assigin Patient
// @route   PUT /api/beds/:id
// @access  Private (Admin/Doctor)
const updateBedStatus = async (req, res) => {
  try {
    const { status, patientId } = req.body;
    const bed = await Bed.findById(req.params.id);
    if (!bed) return res.status(404).json({ message: 'Bed not found' });

    bed.status = status;
    if (status === 'occupied' && patientId) {
      bed.patient = patientId;
      bed.admissionDate = Date.now();
    } else if (status === 'available' || status === 'maintenance') {
      bed.patient = null;
      bed.admissionDate = null;
    }

    await bed.save();
    const updatedBed = await Bed.findById(req.params.id).populate('patient', 'name');
    res.json(updatedBed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBeds, addBed, updateBedStatus };

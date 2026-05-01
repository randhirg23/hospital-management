const PatientRecord = require('../models/PatientRecord');
const User = require('../models/User');

// @desc    Get patient record
// @route   GET /api/records/:patientId
// @access  Private (Patient owning the record, or any Doctor)
const getPatientRecord = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Authorization: User must be doctor or the patient themselves
    if (req.user.role !== 'doctor' && req.user._id.toString() !== patientId) {
      return res.status(401).json({ message: 'Not authorized to view this record' });
    }

    let record = await PatientRecord.findOne({ patient: patientId })
      .populate('prescriptions.doctor', 'name specialization')
      .populate('labReports.doctor', 'name specialization')
      .populate('patient', 'name email phone age gender');

    // If record doesn't exist, create an empty one
    if (!record) {
      record = await PatientRecord.create({
        patient: patientId,
        allergies: [],
        chronicDiseases: [],
        vaccinations: [],
        prescriptions: [],
        labReports: []
      });
      record = await PatientRecord.findById(record._id)
          .populate('patient', 'name email phone age gender');
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update patient basic medical info (allergies, diseases)
// @route   PUT /api/records/:patientId/info
// @access  Private (Patient or Doctor)
const updatePatientInfo = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { allergies, chronicDiseases, vaccinations } = req.body;

    if (req.user.role !== 'doctor' && req.user._id.toString() !== patientId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    let record = await PatientRecord.findOne({ patient: patientId });
    if (!record) {
      record = new PatientRecord({ patient: patientId });
    }

    if (allergies) record.allergies = allergies;
    if (chronicDiseases) record.chronicDiseases = chronicDiseases;
    if (vaccinations) record.vaccinations = vaccinations;

    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add prescription to record
// @route   POST /api/records/:patientId/prescriptions
// @access  Private (Doctor only)
const addPrescription = async (req, res) => {
  try {
    if (req.user.role !== 'doctor') {
      return res.status(401).json({ message: 'Only doctors can add prescriptions' });
    }

    const { patientId } = req.params;
    const { medicines, notes } = req.body;

    let record = await PatientRecord.findOne({ patient: patientId });
    if (!record) {
      record = new PatientRecord({ patient: patientId });
    }

    record.prescriptions.push({
      doctor: req.user._id,
      medicines,
      notes
    });

    await record.save();
    
    // Deduct stock from Pharmacy Inventory
    const Medicine = require('../models/Medicine');
    for (const med of medicines) {
      // Find medicine by partial name match
      const pharmacyMed = await Medicine.findOne({ name: new RegExp('^' + med.name, 'i') });
      if (pharmacyMed && pharmacyMed.stock > 0) {
        pharmacyMed.stock -= 1;
        await pharmacyMed.save();
      }
    }
    
    // return the newly updated record
    const updatedRecord = await PatientRecord.findById(record._id)
      .populate('prescriptions.doctor', 'name specialization')
      .populate('labReports.doctor', 'name specialization');
      
    res.json(updatedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPatientRecord,
  updatePatientInfo,
  addPrescription
};

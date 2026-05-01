import React, { useState } from 'react';
import { recordsAPI } from '../services/api';

const PrescriptionForm = ({ patientId, onClose, onSuccess }) => {
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleRemoveMedicineRow = (index) => {
    const updated = [...medicines];
    updated.splice(index, 1);
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Filter out empty rows
      const validMedicines = medicines.filter(m => m.name && m.dosage);
      if (validMedicines.length === 0 && !notes) {
        alert('Please add at least one medicine or a note.');
        setLoading(false);
        return;
      }
      
      await recordsAPI.addPrescription(patientId, { medicines: validMedicines, notes });
      alert('Prescription created successfully!');
      onSuccess();
    } catch (error) {
      console.error('Error creating prescription:', error);
      alert('Failed to create prescription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 border-b pb-2">Digital Prescription Pad</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 font-bold text-xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-medium text-gray-700">Medications</h3>
              <button 
                type="button" 
                onClick={handleAddMedicineRow}
                className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded"
              >
                + Add Drug
              </button>
            </div>
            
            <div className="space-y-3 bg-gray-50 p-4 rounded border">
              {medicines.map((med, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input 
                    type="text" 
                    placeholder="Drug Name (e.g. Amoxicillin)" 
                    className="border p-2 rounded flex-1"
                    value={med.name}
                    onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                    required
                  />
                  <input 
                    type="text" 
                    placeholder="Dosage (e.g. 500mg)" 
                    className="border p-2 rounded w-32"
                    value={med.dosage}
                    onChange={(e) => handleMedicineChange(index, 'dosage', e.target.value)}
                    required
                  />
                  <input 
                    type="text" 
                    placeholder="Freq (e.g. 1-0-1)" 
                    className="border p-2 rounded w-32"
                    value={med.frequency}
                    onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Duration (e.g. 5 days)" 
                    className="border p-2 rounded w-36"
                    value={med.duration}
                    onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => handleRemoveMedicineRow(index)}
                    className="text-red-500 font-bold px-2"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Doctor Notes & Advice</label>
            <textarea 
              rows="4" 
              className="w-full border border-gray-300 rounded-md p-3"
              placeholder="E.g., Drink plenty of water, avoid cold items..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </div>

          <div className="flex justify-end space-x-3 border-t pt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700 disabled:opacity-50 flex items-center"
            >
              <span className="mr-2">✍️</span> {loading ? 'Saving...' : 'Sign & Prescribe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrescriptionForm;
